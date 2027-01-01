import { describe, expect, it } from "vitest";
import { parseMemberCsv } from "@/lib/member-csv";

const ACE = { name: "Ace", role: "R4" };
const BOB = { name: "Bob", role: "R1" };

describe("parseMemberCsv", () => {
  it.each([
    ["a header", "name,role\nAce,R4\nBob,R1"],
    ["no header", "Ace,R4\nBob,R1"],
    ["columns in another order", "Role,Power,Name\nR4,100,Ace\nR1,50,Bob"],
    ["semicolons", "name;role\nAce;R4\nBob;R1"],
    ["Windows line endings and blank lines", "name,role\r\n\r\nAce,R4\r\nBob,R1\r\n,\r\n"],
    ["spaces and lowercase roles", " Ace , r4\nBob,r1 "],
    ["quoted cells", '"Ace","R4"\n"Bob", "R1"'],
  ])("reads %s", (_case, text) => {
    expect(parseMemberCsv(text)).toEqual({ members: [ACE, BOB], errors: [] });
  });

  it("keeps separators and quotes that belong to a name", () => {
    const { members } = parseMemberCsv('"Ace, the ""Great""",R5\nBig"Bob",R1\nСтража,R2');
    expect(members.map(({ name }) => name)).toEqual(['Ace, the "Great"', 'Big"Bob"', "Стража"]);
  });

  it("reports each line that needs fixing", () => {
    const text = `name,role\nAce,R4\n\n,R1\nBob,R6\nCat\nace,R1\n${"a".repeat(51)},R1`;
    expect(parseMemberCsv(text)).toEqual({
      members: [ACE],
      errors: [
        "Line 4: the name is missing.",
        "Line 5: the role for Bob must be R1 to R5.",
        "Line 6: the role for Cat must be R1 to R5.",
        "Line 7: ace is already on line 2.",
        "Line 8: the name is over 50 characters.",
      ],
    });
  });

  it.each(["", "\n\n", "name,role\n"])("finds no members in %j", (text) => {
    expect(parseMemberCsv(text)).toEqual({ members: [], errors: [] });
  });
});
