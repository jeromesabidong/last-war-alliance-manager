"use server";

import { revalidatePath } from "next/cache";
import { addMember, addMembers, updateMember } from "@/data/members";
import { requireSession } from "@/lib/auth";
import { CSV_TOO_LARGE, MAX_CSV_BYTES, parseMemberCsv } from "@/lib/member-csv";
import { isRole } from "@/lib/roles";

export type MemberFormState = {
  name: string;
  errors?: { name?: string; form?: string };
  saved?: boolean;
};

/** Updates the member with the submitted id, or adds a new one if there is no id. */
export async function saveMember(
  _prev: MemberFormState,
  formData: FormData,
): Promise<MemberFormState> {
  await requireSession();

  const id = formData.get("id");
  const name = String(formData.get("name") ?? "").trim();
  const role = formData.get("role");

  if (!name) return { name, errors: { name: "Enter the member's name." } };
  if (name.length > 50) return { name, errors: { name: "Use 50 characters or fewer." } };
  if (!isRole(role)) return { name, errors: { form: "Choose a role from R1 to R5." } };

  try {
    const saved =
      id === null
        ? await addMember({ name, role })
        : await updateMember({ id: String(id), name, role });
    if (!saved)
      return { name, errors: { name: "A member with this name is already on the roster." } };
  } catch (error) {
    console.error("Saving a member failed", error);
    const form =
      id === null
        ? "Member not added. The database is unavailable. Try again."
        : "Changes not saved. Refresh the page and try again.";
    return { name, errors: { form } };
  }

  revalidatePath("/members");
  return { name, saved: true };
}

export type ImportState = {
  errors?: string[];
  result?: { added: number; skipped: number };
};

/** Adds the members in a CSV file. If any line is wrong, adds none of them. */
export async function importMembers(formData: FormData): Promise<ImportState> {
  await requireSession();

  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) return { errors: ["Choose a CSV file with members."] };
  if (file.size > MAX_CSV_BYTES) return { errors: [CSV_TOO_LARGE] };

  let text: string;
  try {
    // Strict, because other encodings would garble names that are not in Latin letters.
    text = new TextDecoder("utf-8", { fatal: true }).decode(await file.arrayBuffer());
  } catch {
    return { errors: ["This file can't be read. Save it as CSV UTF-8 and try again."] };
  }

  const { members, errors } = parseMemberCsv(text);
  if (errors.length > 0) return { errors };
  if (members.length === 0) return { errors: ["This file has no members. Add one on each line."] };

  let added: number;
  try {
    added = await addMembers(members);
  } catch (error) {
    console.error("Importing members failed", error);
    // Safe to repeat, because members that were added are skipped the next time.
    return { errors: ["The import did not finish. The database is unavailable. Try again."] };
  }

  revalidatePath("/members");
  return { result: { added, skipped: members.length - added } };
}
