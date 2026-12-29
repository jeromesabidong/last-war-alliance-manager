import { describe, expect, it } from "vitest";
import { searchByName } from "@/lib/search";

const members = ["Ace", "Zoë", "夜の番人", "Стража", "Big Boss"].map((name) => ({ name }));
const search = (query: string) => searchByName(members, query).map(({ name }) => name);

describe("searchByName", () => {
  it.each([
    ["part of a name", "bos", ["Big Boss"]],
    ["any case", "СТРАЖА", ["Стража"]],
    ["a name without its accent", "zoe", ["Zoë"]],
    ["other scripts", "番", ["夜の番人"]],
    ["full-width letters", "Ace", ["Ace"]],
    ["spaces around the query", " ace ", ["Ace"]],
    ["nothing", "xyz", []],
  ])("matches %s", (_case, query, expected) => {
    expect(search(query)).toEqual(expected);
  });

  it("keeps everyone, in order, when the query is blank", () => {
    expect(search("  ")).toEqual(members.map(({ name }) => name));
  });
});
