const text = (maxLength) => ({ bsonType: "string", pattern: "\\S", maxLength });
const list = { bsonType: "array", maxItems: 30, items: text(500) };

// The default schedule. Alliances edit it in Settings, so the app never reads it from here.
const DEFAULT_DAYS = [
  {
    _id: "Mon",
    theme: "Radar training",
    points: [
      "Use 1 stamina",
      "Complete 1 radar task",
      "Use at least 660 hero EXP at a time",
      "Use 1 drone combat data",
      "Use 1 drone part",
      "Gather 100 food",
      "Gather 100 iron",
      "Gather 60 coins",
      "Gain 1 drone skill chip point",
    ],
    prepare: [
      "On Sunday, save radar tasks until you are exactly 1 below your storage limit when you first come online on Monday. The 8 displayed tasks must be completed but not collected.",
      "Save drone combat data, drone parts and drone skill chip chests all week.",
      "On Sunday evening, send all three troops to harvest fields, iron mines or gold mines. Time them to finish after 00:05 server time on Monday.",
    ],
    steps: [
      "Collect all radar tasks.",
      "Level up the drone. Do this only on Mondays.",
      "Open all drone skill chip chests.",
      "Keep at least two troops gathering all day.",
      "Use your stamina.",
    ],
    armsRace: { event: "Drone Boost", startHour: 12, endHour: 16 },
  },
  {
    _id: "Tue",
    theme: "Base expansion",
    points: [
      "Use a 1-minute construction speedup",
      "Increase building power by 1",
      "Dispatch 1 UR trade truck",
      "Perform 1 legendary secret task",
      "Recruit 1 survivor",
    ],
    prepare: [
      "Save construction speedups all week.",
      "Leave upgraded buildings in their package if you can.",
      "Collect survivor tickets all week.",
    ],
    steps: [
      "Use all construction speedups on building upgrades, then unpack the buildings.",
      "Trade trucks: tap the dice until the truck turns orange, then send it. Repeat for every truck.",
      "Secret Command Post: in the Secret Mobile Squad tab, refresh until orange missions appear, then start them. Repeat until all are started.",
      "Redeem all survivor tickets at once in the tavern.",
    ],
    armsRace: { event: "City Building", startHour: 4, endHour: 8 },
  },
  {
    _id: "Wed",
    theme: "Age of science",
    points: [
      "Use a 1-minute research speedup",
      "Increase tech power by 1",
      "Use 1 valor badge",
      "Complete 1 radar task",
      "Open 1 drone component chest (points depend on its level)",
    ],
    prepare: [
      "Save research speedups and drone component chests all week.",
      "On Tuesday, save radar tasks until you are exactly 1 below your storage limit when you first come online on Wednesday. The 8 displayed tasks must be completed but not collected.",
    ],
    steps: [
      "Use all research speedups. Put research that costs valor badges first: Alliance Duel, Intercity Truck, Special Forces.",
      "Collect all radar tasks.",
      "Open all drone component chests.",
    ],
    armsRace: { event: "Tech Research", startHour: 8, endHour: 12 },
  },
  {
    _id: "Thu",
    theme: "Train heroes",
    points: [
      "Do 1 elite recruit",
      "Use at least 660 hero EXP at a time",
      "Use 1 legendary, epic or rare hero shard",
      "Use 1 skill medal",
    ],
    prepare: ["Save legendary recruitment tickets, hero EXP, hero shards and skill medals all week."],
    steps: [
      "Redeem all recruitment tickets and hero EXP, ideally during the Arms Race event.",
      "Use all hero shards and skill medals.",
    ],
    armsRace: { event: "Hero Advancement", startHour: 12, endHour: 16 },
  },
  {
    _id: "Fri",
    theme: "Total mobilization",
    points: [
      "Complete 1 radar task",
      "Use a 1-minute construction speedup",
      "Increase building power by 1",
      "Use a 1-minute research speedup",
      "Increase tech power by 1",
      "Use a 1-minute training speedup",
      "Train 1 unit (points depend on its level)",
    ],
    prepare: [
      "On Thursday, save radar tasks until you are exactly 1 below your storage limit when you first come online on Friday. The 8 displayed tasks must be completed but not collected.",
      "Level your barracks so they train at least two different top soldier levels. Example: a level 20 barracks (level 7 soldiers) and a level 24 barracks (level 8 soldiers).",
      "Train soldiers one level below those all week. In the example, level 6.",
      "Save training speedups all week.",
    ],
    steps: [
      "Collect all radar tasks.",
      "Promote all soldiers in the lower barracks, then promote them again in the higher one. In the example, to level 7, then level 8.",
      "Use all training speedups on the promotions.",
    ],
    armsRace: { event: "Unit Progression", startHour: 16, endHour: 20 },
  },
  {
    _id: "Sat",
    theme: "Enemy buster",
    points: [
      "Dispatch 1 UR trade truck",
      "Perform 1 legendary secret task",
      "Use a 1-minute construction speedup",
      "Use a 1-minute research speedup",
      "Use a 1-minute training speedup",
      "Use a 1-minute healing speedup",
      "Kill 1 unit from the rival alliance (points depend on its level)",
      "Kill 1 unit from anyone else (points depend on its level)",
    ],
    warning:
      "Keep a shield up from 00:00 server time on Saturday until at least 00:00 on Sunday. Opponents will attack anyone without one, and the alliance will not step in to help.",
    prepare: ["Activate your shield before the day starts."],
    steps: [
      "Trade trucks: tap the dice until the truck turns orange, then send it. Repeat for every truck.",
      "Secret Command Post: in the Secret Mobile Squad tab, refresh until orange missions appear, then start them. Repeat until all are started.",
      "Only drop your shield while you are fighting for points.",
      "To attack, teleport to the opponents as a group. One player attacks enemy HQs while the others stay shielded and send defense to the attacker's HQ.",
    ],
  },
  {
    _id: "Sun",
    theme: "Free day",
    points: [],
    prepare: [],
    steps: [
      "Save radar tasks for Monday: stop at exactly 1 below your storage limit, with the 8 displayed tasks completed but not collected.",
      "In the evening, send all three troops to harvest fields, iron mines or gold mines. Time them to finish after 00:05 server time on Monday.",
    ],
  },
];

/**
 * The Alliance Duel (VS) schedule: one document per weekday, filled with the default details.
 *
 * @param {import("mongodb").Db} db
 */
export async function up(db) {
  await db.createCollection("duelDays", {
    validator: {
      $jsonSchema: {
        bsonType: "object",
        required: ["_id", "theme", "points", "prepare", "steps", "createdAt", "updatedAt"],
        properties: {
          _id: { enum: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] },
          theme: text(50),
          points: list,
          prepare: list,
          steps: list,
          warning: text(500),
          // Hours are in server time.
          armsRace: {
            bsonType: "object",
            required: ["event", "startHour", "endHour"],
            properties: {
              event: text(50),
              startHour: { bsonType: "int", minimum: 0, maximum: 23 },
              endHour: { bsonType: "int", minimum: 1, maximum: 24 },
            },
          },
          createdAt: { bsonType: "date" },
          updatedAt: { bsonType: "date" },
        },
      },
    },
  });
  const now = new Date();
  await db
    .collection("duelDays")
    .insertMany(DEFAULT_DAYS.map((day) => ({ ...day, createdAt: now, updatedAt: now })));
}

/** @param {import("mongodb").Db} db */
export async function down(db) {
  await db.collection("duelDays").drop();
}
