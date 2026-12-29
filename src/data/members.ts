import "server-only";
import { requireSession } from "@/lib/auth";
import { connectDb } from "@/lib/db";
import type { Role } from "@/lib/roles";
import { MemberModel } from "@/models/member";

export type Member = { id: string; name: string; role: Role };

const DUPLICATE_KEY = 11000;

/** Highest role first, then by name. */
export async function getMembers(): Promise<Member[]> {
  await requireSession();
  await connectDb();
  const docs = await MemberModel.find()
    .sort({ role: -1, name: 1 })
    .collation({ locale: "en", strength: 2 })
    .lean();
  return docs.map(({ _id, name, role }) => ({ id: String(_id), name, role }));
}

/** Returns false if a member already has this name, ignoring case. */
export async function addMember({ name, role }: Omit<Member, "id">): Promise<boolean> {
  await requireSession();
  await connectDb();
  return writeUniqueName(() => MemberModel.create({ name, role }));
}

/** Returns false if another member already has this name, ignoring case. */
export async function updateMember({ id, name, role }: Member): Promise<boolean> {
  await requireSession();
  await connectDb();
  return writeUniqueName(async () => {
    const { matchedCount } = await MemberModel.updateOne(
      { _id: id },
      { $set: { name, role } },
      { runValidators: true },
    );
    if (matchedCount === 0) throw new Error("The member does not exist");
  });
}

/** Runs a write and returns false if the unique index on names rejects it. */
async function writeUniqueName(write: () => Promise<unknown>): Promise<boolean> {
  try {
    await write();
    return true;
  } catch (error) {
    if ((error as { code?: unknown }).code === DUPLICATE_KEY) return false;
    throw error;
  }
}
