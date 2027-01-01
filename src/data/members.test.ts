import { describe, expect, it, vi } from "vitest";
import { addMember, addMembers, getMembers, updateMember } from "@/data/members";
import { MemberModel } from "@/models/member";
import { setupTestDatabase } from "../../test/database";

vi.mock("@/lib/auth", () => ({ requireSession: async () => {} }));

setupTestDatabase();

const DOCUMENT_FAILED_VALIDATION = 121;

describe("members", () => {
  it("lists the highest role first, then by name ignoring case", async () => {
    await addMember({ name: "Zed", role: "R1" });
    await addMember({ name: "bob", role: "R4" });
    await addMember({ name: "Ann", role: "R4" });
    await addMember({ name: "Стража", role: "R5" });

    expect((await getMembers()).map(({ name, role }) => [name, role])).toEqual([
      ["Стража", "R5"],
      ["Ann", "R4"],
      ["bob", "R4"],
      ["Zed", "R1"],
    ]);
  });

  it("refuses a name that is already used, ignoring case", async () => {
    expect(await addMember({ name: "Ace", role: "R1" })).toBe(true);
    expect(await addMember({ name: "ace", role: "R5" })).toBe(false);
    expect(await getMembers()).toMatchObject([{ name: "Ace", role: "R1" }]);
  });

  it("adds many members and leaves those already on the roster as they are", async () => {
    await addMember({ name: "Ace", role: "R5" });

    expect(
      await addMembers([
        { name: "ace", role: "R1" },
        { name: "Bob", role: "R4" },
        { name: "Стража", role: "R2" },
      ]),
    ).toBe(2);
    expect(await addMembers([{ name: "Bob", role: "R1" }])).toBe(0);
    expect(await addMembers([{ name: "Cat", role: "R1" }])).toBe(1);
    expect((await getMembers()).map(({ name, role }) => [name, role])).toEqual([
      ["Ace", "R5"],
      ["Bob", "R4"],
      ["Стража", "R2"],
      ["Cat", "R1"],
    ]);
  });

  it("replaces the role when a member is promoted or reassigned", async () => {
    await addMember({ name: "Ace", role: "R3" });
    const [{ id }] = await getMembers();

    await updateMember({ id, name: "Ace", role: "R5" });
    expect(await getMembers()).toEqual([{ id, name: "Ace", role: "R5" }]);

    await updateMember({ id, name: "Ace", role: "R2" });
    expect(await getMembers()).toEqual([{ id, name: "Ace", role: "R2" }]);
  });

  it("renames a member, but not to a name someone else has", async () => {
    await addMember({ name: "Ace", role: "R5" });
    await addMember({ name: "Bob", role: "R1" });
    const [ace] = await getMembers();

    expect(await updateMember({ ...ace, name: "ACE" })).toBe(true);
    expect(await updateMember({ ...ace, name: "bob", role: "R3" })).toBe(false);
    expect(await getMembers()).toMatchObject([
      { name: "ACE", role: "R5" },
      { name: "Bob", role: "R1" },
    ]);
  });

  it("fails to update a member who does not exist", async () => {
    await expect(
      updateMember({ id: "0123456789abcdef01234567", name: "Ace", role: "R5" }),
    ).rejects.toThrow();
    expect(await getMembers()).toEqual([]);
  });
});

// These rules live in the migration, so they hold even if the app has a bug.
describe("members collection rules", () => {
  it.each([
    ["a blank name", { name: "  " }],
    ["a name over 50 characters", { name: "a".repeat(51) }],
    ["an unknown role", { role: "R6" }],
    ["more than one role", { role: ["R4", "R5"] }],
  ])("reject %s", async (_case, change) => {
    const now = new Date();
    await expect(
      MemberModel.collection.insertOne({
        name: "Ace",
        role: "R1",
        createdAt: now,
        updatedAt: now,
        ...change,
      } as never),
    ).rejects.toMatchObject({ code: DOCUMENT_FAILED_VALIDATION });
  });
});
