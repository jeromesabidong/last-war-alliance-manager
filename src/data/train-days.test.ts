import { beforeEach, describe, expect, it, vi } from "vitest";
import { addMember, getMembers } from "@/data/members";
import {
  attachTracker,
  changeDate,
  deleteTracker,
  getTracker,
  removeTracker,
  trackMembers,
  updateTracker,
} from "@/data/trackers";
import {
  getMemberTrainDays,
  getTrainDays,
  passConductors,
  removeConductors,
  setConductors,
  swapConductors,
  undoPass,
} from "@/data/train-days";
import { TRAIN_TRACKER_ID } from "@/lib/trackers";
import { TrackerModel } from "@/models/tracker";
import { TrackerMemberModel } from "@/models/tracker-member";
import { TrainDayModel } from "@/models/train-day";
import { setupTestDatabase } from "../../test/database";

vi.mock("@/lib/auth", () => ({ requireSession: async () => {} }));

setupTestDatabase();

const DOCUMENT_FAILED_VALIDATION = 121;
const NOBODY = "0123456789abcdef01234567";
const FIRST = "2026-12-01";
const SECOND = "2026-12-02";

let ann: string;
let bob: string;
let cid: string;
let dee: string;
beforeEach(async () => {
  for (const name of ["Ann", "Bob", "Cid", "Dee"]) await addMember({ name, role: "R4" });
  [ann, bob, cid, dee] = (await getMembers()).map(({ id }) => id);
});

const set = (dates: string[], ...memberIds: string[]) =>
  setConductors(dates.map((date) => ({ date, memberIds })));
const pass = (date: string, ...passes: [from: string, to: string | null][]) =>
  passConductors([{ date, passes: passes.map(([from, to]) => ({ from, to })) }]);
const day = (date: string, ...conductors: [memberId: string, passedTo: string | null][]) => ({
  date,
  conductors: conductors.map(([memberId, passedTo]) => ({ memberId, passedTo })),
});

describe("train days", () => {
  it("set one conductor for many days and list only the weeks of the asked month", async () => {
    await set(["2027-01-03", FIRST, "2027-01-04", "2026-11-30", "2026-11-29"], ann);

    expect(await getTrainDays("2026-12")).toEqual([
      day("2026-11-30", [ann, null]),
      day(FIRST, [ann, null]),
      day("2027-01-03", [ann, null]),
    ]);
  });

  it("have up to two conductors, who pass the role separately", async () => {
    await set([FIRST, SECOND], ann, bob);
    expect(await pass(FIRST, [ann, null], [bob, cid])).toBe(true);
    expect(await pass(SECOND, [ann, dee], [bob, cid])).toBe(true);

    expect(await getTrainDays("2026-12")).toEqual([
      day(FIRST, [ann, null], [bob, cid]),
      day(SECOND, [ann, dee], [bob, cid]),
    ]);

    await undoPass([SECOND]);
    expect(await getTrainDays("2026-12")).toEqual([
      day(FIRST, [ann, null], [bob, cid]),
      day(SECOND, [ann, null], [bob, null]),
    ]);
  });

  it("refuse a pass that does not fit the day, for all days", async () => {
    await set([FIRST], ann, bob);
    await set([SECOND], ann);

    expect(await pass(FIRST, [ann, bob], [bob, null])).toBe(false);
    expect(await pass(FIRST, [ann, cid], [bob, cid])).toBe(false);
    expect(await pass(FIRST, [ann, cid])).toBe(false);
    expect(await pass(SECOND, [ann, ann])).toBe(false);
    expect(await pass("2026-12-03", [ann, bob])).toBe(false);
    expect(
      await passConductors([
        { date: SECOND, passes: [{ from: ann, to: cid }] },
        { date: "2026-12-03", passes: [{ from: ann, to: cid }] },
      ]),
    ).toBe(false);
    expect(await getTrainDays("2026-12")).toEqual([
      day(FIRST, [ann, null], [bob, null]),
      day(SECOND, [ann, null]),
    ]);
  });

  it("keep the pass of a conductor who stays, unless it was to the new one", async () => {
    await set([FIRST], ann);
    await pass(FIRST, [ann, bob]);

    await set([FIRST], ann, cid);
    expect(await getTrainDays("2026-12")).toEqual([day(FIRST, [ann, bob], [cid, null])]);

    await set([FIRST], ann, bob);
    expect(await getTrainDays("2026-12")).toEqual([day(FIRST, [ann, null], [bob, null])]);
  });

  it("swap one conductor of each day and leave the others alone", async () => {
    await set([FIRST], ann, bob);
    await set([SECOND], cid);
    await pass(FIRST, [ann, dee], [bob, null]);

    expect(
      await swapConductors({ date: FIRST, memberId: ann }, { date: SECOND, memberId: cid }),
    ).toBe(true);
    expect(await getTrainDays("2026-12")).toEqual([
      day(FIRST, [cid, null], [bob, null]),
      day(SECOND, [ann, null]),
    ]);
  });

  it("refuse a swap that would put someone on a day twice, or that is out of date", async () => {
    await set([FIRST], ann, bob);
    await set([SECOND], bob, cid);
    await pass(SECOND, [bob, null], [cid, dee]);
    await set(["2026-12-03"], dee);
    const before = await getTrainDays("2026-12");
    const swap = (from: string, a: string, to: string, b: string) =>
      swapConductors({ date: from, memberId: a }, { date: to, memberId: b });

    expect(await swap(FIRST, ann, SECOND, bob)).toBe(false);
    expect(await swap(FIRST, bob, SECOND, bob)).toBe(false);
    // Dee already received Cid's place on the second day.
    expect(await swap("2026-12-03", dee, SECOND, bob)).toBe(false);
    expect(await swap(FIRST, dee, SECOND, cid)).toBe(false);
    expect(await swap(FIRST, ann, FIRST, bob)).toBe(false);
    expect(await swap(FIRST, ann, "2026-12-04", cid)).toBe(false);
    expect(await getTrainDays("2026-12")).toEqual(before);
  });

  it("list a member's days in any month, with passed days only for the receiver", async () => {
    await set(["2026-11-30", "2027-01-04"], ann, cid);
    await set([FIRST], bob);
    await pass("2026-11-30", [ann, bob], [cid, null]);

    const dates = async (id: string) => (await getMemberTrainDays(id)).map(({ date }) => date);
    expect(await dates(ann)).toEqual(["2027-01-04"]);
    expect(await dates(bob)).toEqual([FIRST, "2026-11-30"]);
    expect(await dates(cid)).toEqual(["2027-01-04", "2026-11-30"]);
  });

  it("remove only the asked days", async () => {
    await set([FIRST, SECOND, "2026-12-03"], ann);
    await removeConductors([FIRST, "2026-12-03"]);

    expect(await getTrainDays("2026-12")).toMatchObject([{ date: SECOND }]);
  });

  it("fail for a member who does not exist", async () => {
    await expect(set([FIRST], NOBODY)).rejects.toThrow("does not exist");
    await expect(pass(FIRST, [ann, NOBODY])).rejects.toThrow("does not exist");
    expect(await getTrainDays("2026-12")).toEqual([]);
  });
});

describe("the train conductor tracker", () => {
  beforeEach(async () => {
    await TrackerModel.deleteMany({});
    await TrackerModel.create([
      { _id: TRAIN_TRACKER_ID, name: "Train conductor", kind: "generic", icon: "train", type: "date" },
    ] as never);
  });

  const record = async (id: string) => (await getTracker(TRAIN_TRACKER_ID))!.records.get(id);
  const tracked = async () =>
    Object.fromEntries(
      await Promise.all(
        Object.entries({ ann, bob, cid, dee }).map(async ([name, id]) => {
          const found = await record(id);
          return [name, found && !found.removed ? found.dates : null];
        }),
      ),
    );
  const nobody = { ann: null, bob: null, cid: null, dee: null };

  it("tracks everyone assigned, once per day", async () => {
    await set([FIRST, SECOND], ann, bob);
    await set([FIRST], ann, bob);
    expect(await tracked()).toEqual({ ...nobody, ann: [SECOND, FIRST], bob: [SECOND, FIRST] });
    expect((await record(ann))?.log).toHaveLength(2);
  });

  it("moves the day when a conductor is replaced", async () => {
    await set([FIRST], ann, bob);
    await set([FIRST], ann, cid);
    expect(await tracked()).toEqual({ ...nobody, ann: [FIRST], cid: [FIRST] });
    expect(await record(bob)).toMatchObject({
      removed: true,
      log: [
        { change: -1, date: FIRST },
        { change: 1, date: FIRST },
      ],
    });
  });

  it("exchanges the days of a swap", async () => {
    await set([FIRST], ann, bob);
    await set([SECOND], cid);
    await swapConductors({ date: FIRST, memberId: ann }, { date: SECOND, memberId: cid });
    expect(await tracked()).toEqual({ ...nobody, ann: [SECOND], bob: [FIRST], cid: [FIRST] });
    expect((await record(ann))?.log).toMatchObject([
      { change: 1, date: SECOND },
      { change: -1, date: FIRST },
      { change: 1, date: FIRST },
    ]);
  });

  it("follows a pass to the receiver, and back when it is undone", async () => {
    await set([FIRST], ann, bob);
    await pass(FIRST, [ann, cid], [bob, null]);
    expect(await tracked()).toEqual({ ...nobody, bob: [FIRST], cid: [FIRST] });
    await undoPass([FIRST]);
    expect(await tracked()).toEqual({ ...nobody, ann: [FIRST], bob: [FIRST] });
  });

  it("clears only the removed days", async () => {
    await set([FIRST, SECOND], ann);
    await removeConductors([FIRST]);
    expect(await tracked()).toEqual({ ...nobody, ann: [SECOND] });
    await removeConductors([SECOND]);
    expect(await tracked()).toEqual(nobody);
    expect((await record(ann))?.log).toHaveLength(4);
  });

  it("changes neither the calendar nor the tracker if one of them fails", async () => {
    await set([FIRST], ann);
    const write = vi.spyOn(TrackerMemberModel, "bulkWrite").mockRejectedValueOnce(new Error("down"));
    await expect(set([FIRST], bob)).rejects.toThrow("down");
    write.mockRestore();
    expect(await getTrainDays("2026-12")).toEqual([day(FIRST, [ann, null])]);
    expect(await tracked()).toEqual({ ...nobody, ann: [FIRST] });
  });

  it("can be renamed, but stays generic", async () => {
    const change = { id: TRAIN_TRACKER_ID, name: "Conductor", icon: "crown" } as const;
    expect(await updateTracker({ ...change, kind: "positive" })).toBe(true);
    expect((await getTracker(TRAIN_TRACKER_ID))?.tracker).toMatchObject({
      name: "Conductor",
      icon: "crown",
      kind: "generic",
    });
  });

  it("cannot be deleted or changed by hand", async () => {
    await set([FIRST], ann);
    for (const change of [
      () => deleteTracker(TRAIN_TRACKER_ID),
      () => attachTracker(TRAIN_TRACKER_ID, bob, FIRST),
      () => trackMembers(TRAIN_TRACKER_ID, [bob], FIRST),
      () => changeDate(TRAIN_TRACKER_ID, ann, FIRST, false),
      () => removeTracker(TRAIN_TRACKER_ID, ann),
    ])
      await expect(change()).rejects.toThrow("train calendar");
    expect(await tracked()).toEqual({ ...nobody, ann: [FIRST] });
  });
});

// These rules live in the migration, so they hold even if the app has a bug.
describe("train day collection rules", () => {
  it.each([
    ["a day that is not a date", () => ({ _id: "tomorrow" })],
    ["no conductors", () => ({ conductors: [] })],
    ["three conductors", () => ({ conductors: [ann, bob, cid].map((member) => ({ member })) })],
    ["the same conductor twice", () => ({ conductors: [{ member: ann }, { member: ann }] })],
    ["passing to the conductor", () => ({ conductors: [{ member: ann, passedTo: ann }] })],
  ])("reject %s", async (_case, change) => {
    await expect(
      TrainDayModel.create([{ _id: FIRST, conductors: [{ member: ann }], ...change() }], {
        validateBeforeSave: false,
      }),
    ).rejects.toMatchObject({ code: DOCUMENT_FAILED_VALIDATION });
  });
});
