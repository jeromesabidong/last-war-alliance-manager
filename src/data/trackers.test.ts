import { beforeEach, describe, expect, it, vi } from "vitest";
import { addMember, getMembers } from "@/data/members";
import {
  addTracker,
  attachTracker,
  changeCount,
  changeDate,
  deleteTracker,
  getMemberTrackers,
  getTracker,
  getTrackers,
  removeTracker,
  trackMembers,
  updateTracker,
} from "@/data/trackers";
import { SHOWN_LOG } from "@/lib/trackers";
import { TrackerModel } from "@/models/tracker";
import { TrackerMemberModel } from "@/models/tracker-member";
import { setupTestDatabase } from "../../test/database";

vi.mock("@/lib/auth", () => ({ requireSession: async () => {} }));

setupTestDatabase();

const DOCUMENT_FAILED_VALIDATION = 121;
const NOBODY = "0123456789abcdef01234567";
const FIRST = "2026-12-01";
const SECOND = "2026-12-05";

let ann: string;
let bob: string;
let helped: string;
let missed: string;
beforeEach(async () => {
  // The migration adds the default tracker.
  await TrackerModel.deleteMany({});
  for (const name of ["Ann", "Bob"]) await addMember({ name, role: "R4" });
  [ann, bob] = (await getMembers()).map(({ id }) => id);
  await addTracker({ name: "Missed siege", kind: "negative", icon: "target", type: "date" });
  await addTracker({ name: "helped", kind: "positive", icon: "target", type: "count" });
  [helped, missed] = (await getTrackers()).map(({ id }) => id);
});

const recordOf = async (trackerId: string, memberId: string) =>
  (await getTracker(trackerId))?.records.get(memberId);

describe("trackers", () => {
  it("lists them by name ignoring case, each with its own number of members", async () => {
    await attachTracker(missed, ann, FIRST);
    await attachTracker(missed, bob, FIRST);

    expect(await getTrackers()).toEqual([
      { id: helped, name: "helped", kind: "positive", icon: "target", type: "count", members: 0 },
      { id: missed, name: "Missed siege", kind: "negative", icon: "target", type: "date", members: 2 },
    ]);
  });

  it("refuses a name that is already used, ignoring case", async () => {
    expect(await addTracker({ name: "HELPED", kind: "negative", icon: "target", type: "date" })).toBe(false);
    expect(await updateTracker({ id: missed, name: "Helped", kind: "negative", icon: "target" })).toBe(false);
    expect(await getTrackers()).toHaveLength(2);
  });

  it("keeps the type and the members' records when the name or kind changes", async () => {
    await attachTracker(helped, ann, null);

    expect(await updateTracker({ id: helped, name: "Helped", kind: "negative", icon: "target" })).toBe(true);
    expect((await getTracker(helped))?.tracker).toMatchObject({
      name: "Helped",
      kind: "negative",
      type: "count",
    });
    expect((await recordOf(helped, ann))?.count).toBe(1);
  });

  it("can be generic, which is neither positive nor negative", async () => {
    expect(await addTracker({ name: "On holiday", kind: "generic", icon: "target", type: "date" })).toBe(true);
    expect(await updateTracker({ id: helped, name: "Helped", kind: "generic", icon: "target" })).toBe(true);
    expect((await getTrackers()).map(({ kind }) => kind)).toEqual([
      "generic",
      "negative",
      "generic",
    ]);
  });

  it("changes its icon", async () => {
    await updateTracker({ id: helped, name: "helped", kind: "positive", icon: "train" });
    expect((await getTracker(helped))?.tracker.icon).toBe("train");
    expect((await getMemberTrackers(ann)).map(({ tracker }) => tracker.icon)).toEqual([
      "train",
      "target",
    ]);
  });

  it("deletes a tracker with its records and leaves the others alone", async () => {
    await attachTracker(helped, ann, null);
    await attachTracker(missed, ann, FIRST);

    await deleteTracker(missed);
    expect(await getTrackers()).toMatchObject([{ id: helped, members: 1 }]);
    expect(await TrackerMemberModel.countDocuments()).toBe(1);
  });

  it("returns null for a tracker that does not exist", async () => {
    expect(await getTracker(NOBODY)).toBeNull();
    expect(await getTracker("not-an-id")).toBeNull();
  });
});

describe("attaching a tracker", () => {
  it("starts a count at 1 and logs it", async () => {
    expect(await attachTracker(helped, ann, null)).toBe(true);
    expect(await recordOf(helped, ann)).toMatchObject({
      count: 1,
      dates: [],
      log: [{ change: 1, date: null }],
    });
  });

  it("logs the first day of a date tracker, which is required", async () => {
    await expect(attachTracker(missed, ann, null)).rejects.toThrow("needs a date");
    expect(await recordOf(missed, ann)).toBeUndefined();

    expect(await attachTracker(missed, ann, FIRST)).toBe(true);
    expect(await recordOf(missed, ann)).toMatchObject({
      dates: [FIRST],
      log: [{ change: 1, date: FIRST }],
    });
  });

  it("keeps the record if it is already attached", async () => {
    await attachTracker(helped, ann, null);
    await changeCount(helped, ann, 1);
    expect(await attachTracker(helped, ann, null)).toBe(false);
    expect((await recordOf(helped, ann))?.count).toBe(2);
  });

  it("fails if the tracker or the member does not exist", async () => {
    await expect(attachTracker(helped, NOBODY, null)).rejects.toThrow("does not exist");
    await expect(attachTracker(NOBODY, ann, null)).rejects.toThrow("does not exist");
    expect(await TrackerMemberModel.countDocuments()).toBe(0);
  });

  it("shows on that member only, until it is removed", async () => {
    await attachTracker(helped, ann, null);
    await attachTracker(helped, bob, null);

    expect(await getMemberTrackers(ann)).toMatchObject([
      { tracker: { id: helped }, record: { count: 1 } },
      { tracker: { id: missed }, record: null },
    ]);

    await removeTracker(helped, ann);
    expect((await getMemberTrackers(ann)).every(({ record }) => record === null)).toBe(true);
    expect((await recordOf(helped, bob))?.count).toBe(1);
  });
});

describe("removing a tracker from a member", () => {
  it("clears the record, logs the removal and keeps the earlier log", async () => {
    await attachTracker(helped, ann, null);
    await attachTracker(missed, ann, FIRST);
    expect(await removeTracker(helped, ann)).toBe(true);
    expect(await removeTracker(missed, ann)).toBe(true);

    expect(await recordOf(helped, ann)).toMatchObject({
      removed: true,
      count: 0,
      log: [
        { change: -1, removed: true },
        { change: 1, removed: false },
      ],
    });
    expect(await recordOf(missed, ann)).toMatchObject({
      removed: true,
      dates: [],
      log: [{ removed: true }, { date: FIRST }],
    });
    expect((await getTrackers()).map(({ members }) => members)).toEqual([0, 0]);
  });

  it("refuses to change or remove it again afterwards", async () => {
    await attachTracker(helped, ann, null);
    await attachTracker(missed, ann, FIRST);
    await removeTracker(helped, ann);
    await removeTracker(missed, ann);

    expect(await changeCount(helped, ann, 1)).toBe(false);
    expect(await changeDate(missed, ann, SECOND, true)).toBe(false);
    expect(await removeTracker(helped, ann)).toBe(false);
    expect(await removeTracker(helped, bob)).toBe(false);
    expect((await recordOf(helped, ann))?.log).toHaveLength(2);
  });

  it("starts over when it is attached or tracked again, with the earlier log", async () => {
    await attachTracker(helped, ann, null);
    await changeCount(helped, ann, 1);
    await removeTracker(helped, ann);
    expect(await attachTracker(helped, ann, null)).toBe(true);
    expect(await recordOf(helped, ann)).toMatchObject({ removed: false, count: 1 });
    expect((await recordOf(helped, ann))?.log).toHaveLength(4);

    await attachTracker(missed, ann, FIRST);
    await removeTracker(missed, ann);
    expect(await trackMembers(missed, [ann], FIRST)).toBe(1);
    expect(await recordOf(missed, ann)).toMatchObject({ removed: false, dates: [FIRST] });
    expect((await recordOf(missed, ann))?.log).toHaveLength(3);
  });
});

describe("tracking several members", () => {
  it("raises existing counts by one and starts the others at 1", async () => {
    await attachTracker(helped, ann, null);
    await changeCount(helped, ann, 1);

    expect(await trackMembers(helped, [ann, bob], null)).toBe(2);
    expect(await recordOf(helped, ann)).toMatchObject({ count: 3, log: [{}, {}, {}] });
    expect(await recordOf(helped, bob)).toMatchObject({ count: 1, log: [{ change: 1 }] });
  });

  it("logs a day and skips members who already have it", async () => {
    await attachTracker(missed, ann, FIRST);

    expect(await trackMembers(missed, [ann, bob], FIRST)).toBe(1);
    for (const member of [ann, bob])
      expect(await recordOf(missed, member)).toMatchObject({
        dates: [FIRST],
        log: [{ change: 1, date: FIRST }],
      });
    expect((await recordOf(missed, ann))?.log).toHaveLength(1);

    expect(await trackMembers(missed, [ann, bob], FIRST)).toBe(0);
    expect(await trackMembers(missed, [ann, bob], SECOND)).toBe(2);
    expect((await recordOf(missed, ann))?.dates).toEqual([SECOND, FIRST]);
  });

  it("changes nothing if the tracker, a member or the needed day is missing", async () => {
    await expect(trackMembers(helped, [ann, NOBODY], null)).rejects.toThrow("does not exist");
    await expect(trackMembers(NOBODY, [ann], null)).rejects.toThrow("does not exist");
    await expect(trackMembers(missed, [ann], null)).rejects.toThrow("needs a date");
    expect(await TrackerMemberModel.countDocuments()).toBe(0);
  });
});

describe("count trackers", () => {
  it("go up and down for one member and log each change, newest first", async () => {
    await attachTracker(helped, ann, null);
    await attachTracker(helped, bob, null);
    expect(await changeCount(helped, ann, 1)).toBe(true);
    expect(await changeCount(helped, ann, -1)).toBe(true);

    expect(await recordOf(helped, ann)).toMatchObject({
      count: 1,
      log: [{ change: -1, date: null }, { change: 1 }, { change: 1 }],
    });
    expect((await recordOf(helped, bob))?.log).toHaveLength(1);
  });

  it("refuse to go below zero, without logging it", async () => {
    await attachTracker(helped, ann, null);
    expect(await changeCount(helped, ann, -1)).toBe(true);
    expect(await changeCount(helped, ann, -1)).toBe(false);
    const record = await recordOf(helped, ann);
    expect(record?.count).toBe(0);
    expect(record?.log).toHaveLength(2);
  });

  it("lose no change when several are made at once", async () => {
    await attachTracker(helped, ann, null);
    await Promise.all(Array.from({ length: 10 }, () => changeCount(helped, ann, 1)));
    const record = await recordOf(helped, ann);
    expect(record?.count).toBe(11);
    expect(record?.log).toHaveLength(11);
  });

  it("show only the latest changes", async () => {
    await attachTracker(helped, ann, null);
    for (let i = 0; i < SHOWN_LOG; i++) await changeCount(helped, ann, 1);
    await changeCount(helped, ann, -1);
    const log = (await recordOf(helped, ann))!.log;
    expect(log).toHaveLength(SHOWN_LOG);
    expect(log[0].change).toBe(-1);
  });
});

describe("date trackers", () => {
  it("log and remove days, latest day first and newest change first", async () => {
    await attachTracker(missed, ann, SECOND);
    expect(await changeDate(missed, ann, FIRST, true)).toBe(true);
    expect((await recordOf(missed, ann))?.dates).toEqual([SECOND, FIRST]);

    expect(await changeDate(missed, ann, SECOND, false)).toBe(true);
    expect(await recordOf(missed, ann)).toMatchObject({
      dates: [FIRST],
      log: [
        { change: -1, date: SECOND },
        { change: 1, date: FIRST },
        { change: 1, date: SECOND },
      ],
    });
  });

  it("refuse to log a day twice or remove a day that is not logged", async () => {
    await attachTracker(missed, ann, FIRST);
    expect(await changeDate(missed, ann, FIRST, true)).toBe(false);
    expect(await changeDate(missed, ann, SECOND, false)).toBe(false);
    const record = await recordOf(missed, ann);
    expect(record?.dates).toEqual([FIRST]);
    expect(record?.log).toHaveLength(1);
  });
});

it("refuses changes of the wrong type or for a member without the tracker", async () => {
  await attachTracker(helped, ann, null);
  await attachTracker(missed, ann, FIRST);
  expect(await changeCount(missed, ann, 1)).toBe(false);
  expect(await changeDate(helped, ann, FIRST, true)).toBe(false);
  expect(await changeCount(helped, bob, 1)).toBe(false);
  expect(await changeDate(missed, bob, FIRST, true)).toBe(false);
});

// These rules live in the migration, so they hold even if the app has a bug.
describe("tracker collection rules", () => {
  it.each([
    ["a blank name", { name: "  " }],
    ["a name over 50 characters", { name: "a".repeat(51) }],
    ["an unknown kind", { kind: "neutral" }],
    ["an unknown type", { type: "text" }],
    ["an unknown icon", { icon: "star" }],
    ["no icon", { icon: undefined }],
  ])("reject %s", async (_case, change) => {
    await expect(
      TrackerModel.create([{ name: "Ok", kind: "positive", icon: "target", type: "count", ...change } as never], {
        validateBeforeSave: false,
      }),
    ).rejects.toMatchObject({ code: DOCUMENT_FAILED_VALIDATION });
  });

  it.each([
    ["a count below zero", { count: -1 }],
    ["neither a count nor days", {}],
    ["both a count and days", { count: 1, dates: [FIRST] }],
    ["a day that is not a date", { dates: ["tomorrow"] }],
    ["the same day twice", { dates: [FIRST, FIRST] }],
  ])("reject %s", async (_case, record) => {
    await expect(
      TrackerMemberModel.create([{ tracker: helped, member: ann, log: [], ...record }], {
        validateBeforeSave: false,
      }),
    ).rejects.toMatchObject({ code: DOCUMENT_FAILED_VALIDATION });
  });
});
