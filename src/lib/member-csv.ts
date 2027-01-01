import { isRole, type Role } from "@/lib/roles";

/** Far above a full alliance, and below the 1 MB limit on server actions. */
export const MAX_CSV_BYTES = 100_000;
export const CSV_TOO_LARGE = "This file is over 100 KB. Keep only the name and role columns.";

export type MemberCsv = {
  members: { name: string; role: Role }[];
  /** One sentence for each line that needs fixing. */
  errors: string[];
};

/**
 * Reads one member per line: name, then role. With a "name" and "role" header, the columns can be
 * in any order and others are ignored.
 */
export function parseMemberCsv(text: string): MemberCsv {
  const rows = parseCsv(text);
  const header = rows[0]?.cells.map((cell) => cell.toLowerCase()) ?? [];
  const hasHeader = header.includes("name") && header.includes("role");
  const nameColumn = hasHeader ? header.indexOf("name") : 0;
  const roleColumn = hasHeader ? header.indexOf("role") : 1;

  const members: MemberCsv["members"] = [];
  const errors: string[] = [];
  const lineByName = new Map<string, number>();

  for (const { line, cells } of hasHeader ? rows.slice(1) : rows) {
    const name = cells[nameColumn] ?? "";
    const role = (cells[roleColumn] ?? "").toUpperCase();
    const key = name.toLowerCase();
    const firstLine = lineByName.get(key);

    if (!name) errors.push(`Line ${line}: the name is missing.`);
    else if (name.length > 50) errors.push(`Line ${line}: the name is over 50 characters.`);
    else if (!isRole(role)) errors.push(`Line ${line}: the role for ${name} must be R1 to R5.`);
    else if (firstLine) errors.push(`Line ${line}: ${name} is already on line ${firstLine}.`);
    else {
      lineByName.set(key, line);
      members.push({ name, role });
    }
  }
  return { members, errors };
}

type Row = { line: number; cells: string[] };

/** Splits CSV into trimmed cells, without blank rows. Quoted cells can hold separators. */
function parseCsv(text: string): Row[] {
  // Spreadsheets use semicolons where the comma is the decimal mark.
  const separator = text.trimStart().split(/[\r\n]/, 1)[0].includes(",") ? "," : ";";
  const rows: Row[] = [];
  let row: Row = { line: 1, cells: [] };
  let cell = "";
  let quoted = false;
  let line = 1;

  const endCell = () => {
    row.cells.push(cell.trim());
    cell = "";
  };
  const endRow = () => {
    endCell();
    if (row.cells.some(Boolean)) rows.push(row);
  };

  const input = text.replace(/\r\n?/g, "\n");
  for (let i = 0; i < input.length; i++) {
    const char = input[i];
    if (char === "\n") line++;

    if (quoted) {
      if (char !== '"') cell += char;
      else if (input[i + 1] === '"') cell += input[++i];
      else quoted = false;
    } else if (char === '"' && !cell.trim()) {
      cell = "";
      quoted = true;
    } else if (char === separator) endCell();
    else if (char === "\n") {
      endRow();
      row = { line, cells: [] };
    } else cell += char;
  }
  endRow();
  return rows;
}
