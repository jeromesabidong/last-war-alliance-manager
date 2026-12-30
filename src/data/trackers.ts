import "server-only";
import { Types, isValidObjectId } from "mongoose";
import { requireMembers } from "@/data/members";
import { writeUnique } from "@/data/write-unique";
import { requireSession } from "@/lib/auth";
import { connectDb } from "@/lib/db";
import {
  SHOWN_LOG,
  TRAIN_TRACKER_ID,
  isAutomatic,
  type TrackerIconName,
  type TrackerKind,
  type TrackerType,
} from "@/lib/trackers";
import { TrackerModel } from "@/models/tracker";
import { TrackerMemberModel } from "@/models/tracker-member";

export type Tracker = {
  id: string;
  name: string;
  kind: TrackerKind;
  icon: TrackerIconName;
  type: TrackerType;
};

export type TrackerChange = {
  /** 1 for a count that went up or a day that was set, -1 for the opposite. */
  change: number;
  /** The server day that was set or cleared, or null for a count. */
  date: string | null;
  /** True when the whole tracker was removed from the member. */
  removed: boolean;
  /** ISO time of the change. */
  at: string;
};

/** What a tracker holds for one member. */
export type TrackerRecord = {
  /** Always 0 in a date tracker. */
  count: number;
  /** Server days as YYYY-MM-DD, latest first. Always empty in a count tracker. */
  dates: string[];
  /** The latest changes, newest first. */
  log: TrackerChange[];
  /** True if the tracker was removed from the member, so only the log is left. */
  removed: boolean;
};

/** Every tracker by name, with how many members it is attached to. */
export async function getTrackers(): Promise<(Tracker & { members: number })[]> {
  await requireSession();
  await connectDb();
  const [docs, counts] = await Promise.all([
    TrackerModel.find().sort({ name: 1 }).collation({ locale: "en", strength: 2 }).lean(),
    TrackerMemberModel.aggregate<{ _id: unknown; members: number }>([
      { $match: ATTACHED },
      { $group: { _id: "$tracker", members: { $sum: 1 } } },
    ]),
  ]);
  const membersOf = new Map(counts.map(({ _id, members }) => [String(_id), members]));
  return docs.map(({ _id, name, kind, icon, type }) => ({
    id: String(_id),
    name,
    kind,
    icon,
    type,
    members: membersOf.get(String(_id)) ?? 0,
  }));
}

/** A tracker with its record for each member, including those it was removed from. Returns null if there is no such tracker. */
export async function getTracker(
  id: string,
): Promise<{ tracker: Tracker; records: Map<string, TrackerRecord> } | null> {
  await requireSession();
  if (!isValidObjectId(id)) return null;
  await connectDb();
  const [doc, records] = await Promise.all([
    TrackerModel.findById(id).lean(),
    TrackerMemberModel.find({ tracker: id }, LATEST_LOG).lean(),
  ]);
  return (
    doc && {
      tracker: {
        id: String(doc._id),
        name: doc.name,
        kind: doc.kind,
        icon: doc.icon,
        type: doc.type,
      },
      records: new Map(records.map((record) => [String(record.member), toRecord(record)])),
    }
  );
}

/** Every tracker by name, with the member's record, or null if it is not attached to them. */
export async function getMemberTrackers(
  memberId: string,
): Promise<{ tracker: Tracker; record: TrackerRecord | null }[]> {
  const trackers = await getTrackers();
  // Named by tracker as well, so the unique index on both is used.
  const docs = await TrackerMemberModel.find(
    { tracker: { $in: trackers.map(({ id }) => id) }, member: memberId, ...ATTACHED },
    LATEST_LOG,
  ).lean();
  const recordOf = new Map(docs.map((doc) => [String(doc.tracker), toRecord(doc)]));
  return trackers.map(({ id, name, kind, icon, type }) => ({
    tracker: { id, name, kind, icon, type },
    record: recordOf.get(id) ?? null,
  }));
}

/** Leaves out records that were removed and only kept for their log. */
const ATTACHED = { removedAt: null };

const LATEST_LOG = { log: { $slice: -SHOWN_LOG } };

const toRecord = ({
  count,
  dates,
  log,
  removedAt,
}: {
  count?: number | null;
  dates?: string[] | null;
  log: { change: number; date?: string | null; removed?: boolean | null; at: Date }[];
  removedAt?: Date | null;
}): TrackerRecord => ({
  count: count ?? 0,
  dates: (dates ?? []).toSorted().reverse(),
  log: log
    .map(({ change, date, removed, at }) => ({
      change,
      date: date ?? null,
      removed: removed ?? false,
      at: at.toISOString(),
    }))
    .reverse(),
  removed: Boolean(removedAt),
});

/** Returns false if a tracker already has this name, ignoring case. */
export async function addTracker({
  name,
  kind,
  icon,
  type,
}: Omit<Tracker, "id">): Promise<boolean> {
  await requireSession();
  await connectDb();
  return writeUnique(() => TrackerModel.create({ name, kind, icon, type }));
}

/**
 * Changes the name, kind and icon. The type is fixed, because members already have a count or days.
 * The default tracker also stays generic.
 * Returns false if another tracker already has this name, ignoring case.
 */
export async function updateTracker({
  id,
  name,
  kind,
  icon,
}: Omit<Tracker, "type">): Promise<boolean> {
  await requireSession();
  await connectDb();
  return writeUnique(async () => {
    const { matchedCount } = await TrackerModel.updateOne(
      { _id: id },
      { $set: { name, icon, ...(!isAutomatic({ id }) && { kind }) } },
      { runValidators: true },
    );
    if (matchedCount === 0) throw new Error("The tracker does not exist");
  });
}

/** Throws for the tracker that only the train calendar may change. */
function refuseAutomatic(id: string) {
  if (new Types.ObjectId(id).equals(TRAIN_TRACKER_ID))
    throw new Error("The train calendar manages this tracker");
}

/** Deletes a tracker and everything it holds for its members. */
export async function deleteTracker(id: string): Promise<void> {
  await requireSession();
  refuseAutomatic(id);
  await connectDb();
  // Members first, so a failure in between leaves a tracker that can be deleted again.
  await TrackerMemberModel.deleteMany({ tracker: id });
  await TrackerModel.deleteOne({ _id: id });
}

/**
 * Attaches a tracker to a member and makes the first log entry: a count starts at 1, and a date
 * tracker needs its first day. A tracker that was removed keeps its earlier log. Returns false if
 * it is already attached.
 */
export async function attachTracker(
  trackerId: string,
  memberId: string,
  date: string | null,
): Promise<boolean> {
  await requireSession();
  refuseAutomatic(trackerId);
  await connectDb();
  await requireMembers([memberId]);
  const tracker = await TrackerModel.findById(trackerId).lean();
  if (!tracker) throw new Error("The tracker does not exist");
  if (tracker.type === "date" && !date) throw new Error("A date tracker needs a date");
  const isDate = tracker.type === "date";
  const first = isDate ? { dates: [date] } : { count: 1 };
  const log = { change: 1, ...(isDate && { date }), at: new Date() };
  const { matchedCount } = await TrackerMemberModel.updateOne(
    { tracker: trackerId, member: memberId, removedAt: { $ne: null } },
    { $set: first, $unset: { removedAt: "" }, $push: { log } },
  );
  if (matchedCount > 0) return true;
  return writeUnique(() =>
    TrackerMemberModel.create([{ tracker: trackerId, member: memberId, ...first, log: [log] }] as never),
  );
}

/**
 * Logs several members at once, attaching the tracker to those who do not have it. A count goes up
 * by one. In a date tracker the day is logged, except for members who already have that day.
 * Returns how many members were logged.
 */
export async function trackMembers(
  trackerId: string,
  memberIds: string[],
  date: string | null,
): Promise<number> {
  await requireSession();
  refuseAutomatic(trackerId);
  await connectDb();
  await requireMembers(memberIds);
  const tracker = await TrackerModel.findById(trackerId).lean();
  if (!tracker) throw new Error("The tracker does not exist");
  const isDate = tracker.type === "date";
  if (isDate && !date) throw new Error("A date tracker needs a date");

  // Everyone gets an empty record first, so the update below treats all members the same.
  await TrackerMemberModel.bulkWrite(
    memberIds.map((member) => ({
      updateOne: {
        filter: { tracker: trackerId, member },
        update: { $setOnInsert: { ...(isDate ? { dates: [] } : { count: 0 }), log: [] } },
        upsert: true,
      },
    })),
  );
  const chosen = { tracker: trackerId, member: { $in: memberIds } };
  const at = new Date();
  const { modifiedCount } = isDate
    ? await TrackerMemberModel.updateMany(
        { ...chosen, dates: { $ne: date } },
        { $push: { dates: date, log: { change: 1, date, at } }, $unset: { removedAt: "" } },
      )
    : await TrackerMemberModel.updateMany(chosen, {
        $inc: { count: 1 },
        $push: { log: { change: 1, at } },
        $unset: { removedAt: "" },
      });
  return modifiedCount;
}

/**
 * Removes a tracker from a member: clears their count or days and logs the removal. The log is
 * kept. Returns false if it is not attached.
 */
export async function removeTracker(trackerId: string, memberId: string): Promise<boolean> {
  await requireSession();
  refuseAutomatic(trackerId);
  await connectDb();
  const tracker = await TrackerModel.findById(trackerId).lean();
  if (!tracker) return false;
  const at = new Date();
  const { matchedCount } = await TrackerMemberModel.updateOne(
    { tracker: trackerId, member: memberId, ...ATTACHED },
    {
      $set: { ...(tracker.type === "count" ? { count: 0 } : { dates: [] }), removedAt: at },
      $push: { log: { change: -1, removed: true, at } },
    },
  );
  return matchedCount > 0;
}

/**
 * Adds or takes away one, and logs it. Returns false and changes nothing if the count would go
 * below zero, or the member has no count in this tracker.
 */
export async function changeCount(
  trackerId: string,
  memberId: string,
  change: 1 | -1,
): Promise<boolean> {
  await requireSession();
  await connectDb();
  const { matchedCount } = await TrackerMemberModel.updateOne(
    { tracker: trackerId, member: memberId, ...ATTACHED, count: { $gte: change === 1 ? 0 : 1 } },
    { $inc: { count: change }, $push: { log: { change, at: new Date() } } },
  );
  return matchedCount > 0;
}

/**
 * Sets or clears a day, and logs it. Returns false and changes nothing if the day already was
 * that way, or the member has no days in this tracker.
 */
export async function changeDate(
  trackerId: string,
  memberId: string,
  date: string,
  on: boolean,
): Promise<boolean> {
  await requireSession();
  refuseAutomatic(trackerId);
  await connectDb();
  const log = { change: on ? 1 : -1, date, at: new Date() };
  const { matchedCount } = await TrackerMemberModel.updateOne(
    {
      tracker: trackerId,
      member: memberId,
      ...ATTACHED,
      dates: on ? { $exists: true, $ne: date } : date,
    },
    on ? { $push: { dates: date, log } } : { $pull: { dates: date }, $push: { log } },
  );
  return matchedCount > 0;
}
