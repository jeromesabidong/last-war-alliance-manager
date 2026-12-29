const properties = {
  _id: { enum: ["app"] },
  allianceName: { bsonType: "string", pattern: "\\S", maxLength: 50 },
  serverNumber: { bsonType: "int", minimum: 1 },
  createdAt: { bsonType: "date" },
  updatedAt: { bsonType: "date" },
};

/** @param {import("mongodb").Db} db */
const setProperties = (db, value) =>
  db.command({
    collMod: "settings",
    validator: {
      $jsonSchema: {
        bsonType: "object",
        required: ["_id", "allianceName", "serverNumber", "createdAt", "updatedAt"],
        properties: value,
      },
    },
  });

/**
 * Adds the optional `saveWeek`: the Monday (YYYY-MM-DD, server time) of the week marked as a save week.
 *
 * @param {import("mongodb").Db} db
 */
export async function up(db) {
  await setProperties(db, {
    ...properties,
    saveWeek: { bsonType: "string", pattern: "^\\d{4}-\\d{2}-\\d{2}$" },
  });
}

/** @param {import("mongodb").Db} db */
export async function down(db) {
  await db.collection("settings").updateMany({}, { $unset: { saveWeek: "" } });
  await setProperties(db, properties);
}
