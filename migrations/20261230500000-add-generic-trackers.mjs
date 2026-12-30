/** @param {import("mongodb").Db} db */
const setKinds = (db, kinds) =>
  db.command({
    collMod: "trackers",
    validator: {
      $jsonSchema: {
        bsonType: "object",
        required: ["name", "kind", "type", "createdAt", "updatedAt"],
        properties: {
          name: { bsonType: "string", pattern: "\\S", maxLength: 50 },
          kind: { enum: kinds },
          type: { enum: ["count", "date"] },
          createdAt: { bsonType: "date" },
          updatedAt: { bsonType: "date" },
        },
      },
    },
  });

/**
 * Adds a third kind of tracker, for things that are neither good nor bad.
 *
 * @param {import("mongodb").Db} db
 */
export async function up(db) {
  await setKinds(db, ["positive", "negative", "generic"]);
}

/** @param {import("mongodb").Db} db */
export async function down(db) {
  // Only people can say which of the other kinds fits.
  if (await db.collection("trackers").findOne({ kind: "generic" }))
    throw new Error("Change or delete the generic trackers first");
  await setKinds(db, ["positive", "negative"]);
}
