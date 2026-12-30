import "server-only";
import type { ClientSession } from "mongoose";
import { TRAIN_TRACKER_ID } from "@/lib/trackers";
import { TrackerMemberModel } from "@/models/tracker-member";
import { TrainDayModel } from "@/models/train-day";

/**
 * Makes the train conductor tracker match the calendar on these days, and logs what changed. A
 * day belongs to the member who ended up as conductor, so to the receiver if it was passed on.
 *
 * Call it in the transaction that changes the calendar.
 */
export async function syncConductorTracker(dates: string[], session: ClientSession) {
  const days = await TrainDayModel.find({ _id: { $in: dates } })
    .session(session)
    .lean();
  const records = await TrackerMemberModel.find({
    tracker: TRAIN_TRACKER_ID,
    dates: { $in: dates },
  })
    .session(session)
    .lean();

  const at = new Date();
  const changes = [...dates].sort().flatMap((date) => {
    const conductors = days.find(({ _id }) => _id === date)?.conductors ?? [];
    const wanted = conductors.map(({ member, passedTo }) => String(passedTo ?? member));
    const current = records
      .filter((record) => record.dates?.includes(date))
      .map(({ member }) => String(member));
    return [
      ...current
        .filter((member) => !wanted.includes(member))
        .map((member) => ({
          updateOne: {
            filter: { tracker: TRAIN_TRACKER_ID, member },
            update: { $pull: { dates: date }, $push: { log: { change: -1, date, at } } },
          },
        })),
      ...wanted
        .filter((member) => !current.includes(member))
        .map((member) => ({
          updateOne: {
            filter: { tracker: TRAIN_TRACKER_ID, member },
            update: {
              $push: { dates: date, log: { change: 1, date, at } },
              $unset: { removedAt: "" },
            },
            upsert: true,
          },
        })),
    ];
  });
  if (changes.length === 0) return;

  await TrackerMemberModel.bulkWrite(changes, { session });
  // Members without any day left are no longer listed. Their log is kept.
  await TrackerMemberModel.updateMany(
    { tracker: TRAIN_TRACKER_ID, dates: { $size: 0 }, removedAt: null },
    { $set: { removedAt: at } },
    { session },
  );
}
