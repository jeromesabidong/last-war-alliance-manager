const day = {
  bsonType: "string",
  pattern: "^[0-9]{4}-(0[1-9]|1[0-2])-(0[1-9]|[12][0-9]|3[01])$",
};

/**
 * @param {import("mongodb").Db} db
 * @param {{ record?: object, change?: object }} added
 */
const setRules = (db, { record, change } = {}) =>
  db.command({
    collMod: "trackerMembers",
    validator: {
      $jsonSchema: {
        bsonType: "object",
        required: ["tracker", "member", "log", "createdAt", "updatedAt"],
        oneOf: [{ required: ["count"] }, { required: ["dates"] }],
        properties: {
          tracker: { bsonType: "objectId" },
          member: { bsonType: "objectId" },
          count: { bsonType: "number", minimum: 0, multipleOf: 1 },
          dates: { bsonType: "array", uniqueItems: true, items: day },
          log: {
            bsonType: "array",
            items: {
              bsonType: "object",
              required: ["change", "at"],
              properties: {
                change: { enum: [1, -1] },
                date: day,
                at: { bsonType: "date" },
                ...change,
              },
            },
          },
          createdAt: { bsonType: "date" },
          updatedAt: { bsonType: "date" },
          ...record,
        },
      },
    },
  });

/**
 * Keeps the log when a tracker is removed from a member. The record stays, emptied and with
 * `removedAt`, and its log gets an entry with `removed`.
 *
 * @param {import("mongodb").Db} db
 */
export async function up(db) {
  await setRules(db, {
    record: { removedAt: { bsonType: "date" } },
    change: { removed: { enum: [true] } },
  });
}

/** @param {import("mongodb").Db} db */
export async function down(db) {
  // Without `removedAt` these would count as attached again.
  await db.collection("trackerMembers").deleteMany({ removedAt: { $exists: true } });
  await db
    .collection("trackerMembers")
    .updateMany({ "log.removed": true }, { $unset: { "log.$[].removed": "" } });
  await setRules(db);
}
