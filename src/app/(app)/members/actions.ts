"use server";

import { revalidatePath } from "next/cache";
import { addMember, updateMember } from "@/data/members";
import { requireSession } from "@/lib/auth";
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
