import { ObjectId } from "mongodb";

// The app finds the tracker by this id. See TRAIN_TRACKER_ID in src/lib/trackers.ts.
const TRACKER = new ObjectId("000000000000000000000001");
const NAME = "Train conductor";

/**
 * Adds the default tracker that the train calendar fills in, with the days already in it. A day
 * that was passed on belongs to the member who received it.
 *
 * @param {import("mongodb").Db} db
 */
export async function up(db) {
  const taken = await db
    .collection("trackers")
    .findOne({ name: NAME }, { collation: { locale: "en", strength: 2 } });
  if (taken) throw new Error(`Rename the tracker "${taken.name}" first`);

  const records = new Map();
  for await (const day of db.collection("trainDays").find().sort({ _id: 1 })) {
    for (const { member, passedTo } of day.conductors) {
      const holder = passedTo ?? member;
      const record = records.get(String(holder)) ?? { member: holder, dates: [], log: [] };
      record.dates.push(day._id);
      record.log.push({ change: 1, date: day._id, at: day.updatedAt });
      records.set(String(holder), record);
    }
  }

  const now = new Date();
  const times = { createdAt: now, updatedAt: now };
  if (records.size > 0)
    await db.collection("trackerMembers").insertMany(
      [...records.values()].map(({ member, dates, log }) => ({
        tracker: TRACKER,
        member,
        dates,
        log: log.sort((a, b) => a.at - b.at),
        ...times,
      })),
    );
  await db.collection("trackers").insertOne({
    _id: TRACKER,
    name: NAME,
    kind: "generic",
    icon: "train",
    type: "date",
    ...times,
  });
}

/** @param {import("mongodb").Db} db */
export async function down(db) {
  await db.collection("trackers").deleteOne({ _id: TRACKER });
  await db.collection("trackerMembers").deleteMany({ tracker: TRACKER });
}
