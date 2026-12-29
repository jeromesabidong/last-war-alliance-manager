const id = { bsonType: "objectId" };

// Everyone named on a day, as conductor or receiver of a pass.
const ids = {
  $concatArrays: [
    { $ifNull: ["$conductors.member", []] },
    { $ifNull: ["$conductors.passedTo", []] },
  ],
};

/**
 * Train conductors: one document per server day that has any. A day has up to two, and
 * `passedTo` is set when a conductor handed the role to another member.
 *
 * @param {import("mongodb").Db} db
 */
export async function up(db) {
  await db.createCollection("trainDays", {
    validator: {
      $jsonSchema: {
        bsonType: "object",
        required: ["_id", "conductors", "createdAt", "updatedAt"],
        properties: {
          _id: {
            bsonType: "string",
            pattern: "^[0-9]{4}-(0[1-9]|1[0-2])-(0[1-9]|[12][0-9]|3[01])$",
          },
          conductors: {
            bsonType: "array",
            minItems: 1,
            maxItems: 2,
            items: {
              bsonType: "object",
              required: ["member"],
              properties: { member: id, passedTo: id },
            },
          },
          createdAt: { bsonType: "date" },
          updatedAt: { bsonType: "date" },
        },
      },
      // Nobody appears twice in a day, so nobody passes to themselves or to a fellow conductor.
      $expr: { $eq: [{ $size: ids }, { $size: { $setUnion: [ids] } }] },
    },
  });
}

/** @param {import("mongodb").Db} db */
export async function down(db) {
  await db.collection("trainDays").drop();
}
