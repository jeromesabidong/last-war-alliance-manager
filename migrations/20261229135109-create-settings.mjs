/**
 * Application settings: a single document with _id "app".
 * The app creates it once the alliance name and server number are known.
 *
 * @param {import("mongodb").Db} db
 */
export async function up(db) {
  await db.createCollection("settings", {
    validator: {
      $jsonSchema: {
        bsonType: "object",
        required: ["_id", "allianceName", "serverNumber", "createdAt", "updatedAt"],
        properties: {
          _id: { enum: ["app"] },
          allianceName: { bsonType: "string", pattern: "\\S", maxLength: 50 },
          serverNumber: { bsonType: "int", minimum: 1 },
          createdAt: { bsonType: "date" },
          updatedAt: { bsonType: "date" },
        },
      },
    },
  });
}

/** @param {import("mongodb").Db} db */
export async function down(db) {
  await db.collection("settings").drop();
}
