import "server-only";
import mongoose, { type ClientSession } from "mongoose";
import { syncConductorTracker } from "@/data/conductor-tracker";
import { requireMembers } from "@/data/members";
import { requireSession } from "@/lib/auth";
import { monthWeeks } from "@/lib/calendar";
import { connectDb } from "@/lib/db";
import type { TrainAssignment, TrainPass, TrainSpot } from "@/lib/train";
import { TrainDayModel } from "@/models/train-day";

export type Conductor = {
  memberId: string;
  /** Id of the member they handed the role to, if they did. */
  passedTo: string | null;
};

export type TrainDay = {
  /** The server day, as YYYY-MM-DD. */
  date: string;
  /** One or two. */
  conductors: Conductor[];
};

/** The days with a conductor in the full weeks that cover a month (YYYY-MM), in order. */
export async function getTrainDays(month: string): Promise<TrainDay[]> {
  await requireSession();
  await connectDb();
  const { from, to } = monthWeeks(month);
  const docs = await TrainDayModel.find({ _id: { $gte: from, $lte: to } })
    .sort({ _id: 1 })
    .lean();
  return docs.map(toTrainDay);
}

/**
 * Every day a member ended up as conductor, latest first: assigned and kept, or passed to them.
 * A day they passed on belongs to the member who received it.
 */
export async function getMemberTrainDays(memberId: string): Promise<TrainDay[]> {
  await requireSession();
  await connectDb();
  const docs = await TrainDayModel.find({
    $or: [
      { conductors: { $elemMatch: { member: memberId, passedTo: null } } },
      { "conductors.passedTo": memberId },
    ],
  })
    .sort({ _id: -1 })
    .lean();
  return docs.map(toTrainDay);
}

/** Replaces the conductors of each day. Those who stay keep their pass, unless it is to a new one. */
export async function setConductors(assignments: TrainAssignment[]): Promise<void> {
  await requireSession();
  await connectDb();
  await requireMembers(assignments.flatMap(({ memberIds }) => memberIds));
  const current = await findDays(assignments.map(({ date }) => date));
  await saveDays(
    assignments.map(({ date, memberIds }) => ({
      date,
      conductors: memberIds.map((memberId) => {
        const passedTo = current
          .get(date)
          ?.find((conductor) => conductor.memberId === memberId)?.passedTo;
        return { memberId, passedTo: passedTo && !memberIds.includes(passedTo) ? passedTo : null };
      }),
    })),
  );
}

/**
 * Records who the conductors of each day passed the role to. Returns false and changes nothing
 * if the conductors have changed, or someone would hold the role twice on a day.
 */
export async function passConductors(days: TrainPass[]): Promise<boolean> {
  await requireSession();
  await connectDb();
  await requireMembers(days.flatMap(({ passes }) => passes.flatMap(({ to }) => to ?? [])));
  const current = await findDays(days.map(({ date }) => date));
  const valid = days.every(({ date, passes }) => {
    const conductors = current.get(date)?.map(({ memberId }) => memberId) ?? [];
    const ids = passes.flatMap(({ from, to }) => (to ? [from, to] : [from]));
    return (
      conductors.length === passes.length &&
      passes.every(({ from }) => conductors.includes(from)) &&
      new Set(ids).size === ids.length
    );
  });
  if (!valid) return false;
  await saveDays(
    days.map(({ date, passes }) => ({
      date,
      conductors: passes.map(({ from, to }) => ({ memberId: from, passedTo: to })),
    })),
  );
  return true;
}

/**
 * Swaps two conductors between their days, which clears both their passes. Returns false and
 * changes nothing if either has left their day, or already has a part in the other day.
 */
export async function swapConductors(a: TrainSpot, b: TrainSpot): Promise<boolean> {
  await requireSession();
  await connectDb();
  const current = await findDays([a.date, b.date]);
  const replaceOn = (leaving: TrainSpot, arriving: TrainSpot): TrainDay | null => {
    const conductors = current.get(leaving.date) ?? [];
    const others = conductors.filter(({ memberId }) => memberId !== leaving.memberId);
    if (others.length === conductors.length) return null;
    if (others.some((other) => [other.memberId, other.passedTo].includes(arriving.memberId)))
      return null;
    return {
      date: leaving.date,
      conductors: conductors.map((conductor) =>
        conductor.memberId === leaving.memberId
          ? { memberId: arriving.memberId, passedTo: null }
          : conductor,
      ),
    };
  };
  const first = replaceOn(a, b);
  const second = replaceOn(b, a);
  if (!first || !second || a.date === b.date || a.memberId === b.memberId) return false;
  await saveDays([first, second]);
  return true;
}

export async function undoPass(dates: string[]): Promise<void> {
  await requireSession();
  await connectDb();
  await changeDays(dates, (session) =>
    TrainDayModel.updateMany(
      { _id: { $in: dates } },
      { $unset: { "conductors.$[].passedTo": "" } },
      { session },
    ),
  );
}

export async function removeConductors(dates: string[]): Promise<void> {
  await requireSession();
  await connectDb();
  await changeDays(dates, (session) =>
    TrainDayModel.deleteMany({ _id: { $in: dates } }, { session }),
  );
}

type Doc = { _id: string; conductors: { member: unknown; passedTo?: unknown }[] };

const toTrainDay = ({ _id, conductors }: Doc): TrainDay => ({
  date: _id,
  conductors: conductors.map(({ member, passedTo }) => ({
    memberId: String(member),
    passedTo: passedTo ? String(passedTo) : null,
  })),
});

async function findDays(dates: string[]) {
  const docs = await TrainDayModel.find({ _id: { $in: dates } }).lean();
  return new Map(docs.map(toTrainDay).map(({ date, conductors }) => [date, conductors]));
}

/** Changes the calendar and the train conductor tracker together, or neither if one fails. */
async function changeDays(dates: string[], write: (session: ClientSession) => Promise<unknown>) {
  await mongoose.connection.transaction(async (session) => {
    await write(session);
    await syncConductorTracker(dates, session);
  });
}

async function saveDays(days: TrainDay[]) {
  const updates = days.map(({ date, conductors }) => ({
    updateOne: {
      filter: { _id: date },
      update: {
        $set: {
          conductors: conductors.map(({ memberId, passedTo }) => ({
            member: memberId,
            ...(passedTo && { passedTo }),
          })),
        },
      },
      upsert: true,
    },
  }));
  await changeDays(
    days.map(({ date }) => date),
    (session) => TrainDayModel.bulkWrite(updates, { session }),
  );
}
