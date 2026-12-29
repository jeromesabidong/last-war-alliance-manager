/**
 * Alliance members. Each has one role, from R5 (alliance officials) to R1.
 *
 * @param {import("mongodb").Db} db
 */
export async function up(db) {
  await db.createCollection("members", {
    validator: {
      $jsonSchema: {
        bsonType: "object",
        required: ["name", "role", "createdAt", "updatedAt"],
        properties: {
          name: { bsonType: "string", pattern: "\\S", maxLength: 50 },
          role: { enum: ["R5", "R4", "R3", "R2", "R1"] },
          createdAt: { bsonType: "date" },
          updatedAt: { bsonType: "date" },
        },
      },
    },
  });
  // Strength 2 ignores case, so "Ace" and "ace" count as the same member.
  await db
    .collection("members")
    .createIndex({ name: 1 }, { unique: true, collation: { locale: "en", strength: 2 } });
}

/** @param {import("mongodb").Db} db */
export async function down(db) {
  await db.collection("members").drop();
}
