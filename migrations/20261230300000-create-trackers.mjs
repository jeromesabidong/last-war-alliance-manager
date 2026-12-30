const day = {
  bsonType: "string",
  pattern: "^[0-9]{4}-(0[1-9]|1[0-2])-(0[1-9]|[12][0-9]|3[01])$",
};

/**
 * Trackers for good or bad things members do in the game, and one document per member assigned to
 * a tracker. That document holds either a count or a list of days, depending on the tracker's
 * type, with a log of every change to it.
 *
 * @param {import("mongodb").Db} db
 */
export async function up(db) {
  await db.createCollection("trackers", {
    validator: {
      $jsonSchema: {
        bsonType: "object",
        required: ["name", "kind", "type", "createdAt", "updatedAt"],
        properties: {
          name: { bsonType: "string", pattern: "\\S", maxLength: 50 },
          kind: { enum: ["positive", "negative"] },
          type: { enum: ["count", "date"] },
          createdAt: { bsonType: "date" },
          updatedAt: { bsonType: "date" },
        },
      },
    },
  });
  // Strength 2 ignores case, as for member names.
  await db
    .collection("trackers")
    .createIndex({ name: 1 }, { unique: true, collation: { locale: "en", strength: 2 } });

  await db.createCollection("trackerMembers", {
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
              properties: { change: { enum: [1, -1] }, date: day, at: { bsonType: "date" } },
            },
          },
          createdAt: { bsonType: "date" },
          updatedAt: { bsonType: "date" },
        },
      },
    },
  });
  await db
    .collection("trackerMembers")
    .createIndex({ tracker: 1, member: 1 }, { unique: true });
}

/** @param {import("mongodb").Db} db */
export async function down(db) {
  await db.collection("trackerMembers").drop();
  await db.collection("trackers").drop();
}
