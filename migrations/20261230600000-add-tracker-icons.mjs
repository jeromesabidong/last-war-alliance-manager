const properties = {
  name: { bsonType: "string", pattern: "\\S", maxLength: 50 },
  kind: { enum: ["positive", "negative", "generic"] },
  type: { enum: ["count", "date"] },
  createdAt: { bsonType: "date" },
  updatedAt: { bsonType: "date" },
};

const icon = {
  enum: [
    "target",
    "swords",
    "shield",
    "bomb",
    "skull",
    "flame",
    "castle",
    "flag",
    "train",
    "handshake",
    "crown",
    "trophy",
    "medal",
    "gem",
    "coins",
  ],
};

/** @param {import("mongodb").Db} db */
const setRules = (db, required, added) =>
  db.command({
    collMod: "trackers",
    validator: {
      $jsonSchema: {
        bsonType: "object",
        required: ["name", "kind", "type", "createdAt", "updatedAt", ...required],
        properties: { ...properties, ...added },
      },
    },
  });

/**
 * Gives every tracker an icon. Those that already exist start with the target.
 *
 * @param {import("mongodb").Db} db
 */
export async function up(db) {
  await db
    .collection("trackers")
    .updateMany({ icon: { $exists: false } }, { $set: { icon: "target" } });
  await setRules(db, ["icon"], { icon });
}

/** @param {import("mongodb").Db} db */
export async function down(db) {
  await setRules(db, [], {});
  await db.collection("trackers").updateMany({}, { $unset: { icon: "" } });
}
