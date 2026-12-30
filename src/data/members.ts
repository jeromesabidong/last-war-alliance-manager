import "server-only";
import { writeUnique } from "@/data/write-unique";
import { requireSession } from "@/lib/auth";
import { connectDb } from "@/lib/db";
import type { Role } from "@/lib/roles";
import { MemberModel } from "@/models/member";

export type Member = { id: string; name: string; role: Role };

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
  return writeUnique(() => MemberModel.create({ name, role }));
}

/** Returns false if another member already has this name, ignoring case. */
export async function updateMember({ id, name, role }: Member): Promise<boolean> {
  await requireSession();
  await connectDb();
  return writeUnique(async () => {
    const { matchedCount } = await MemberModel.updateOne(
      { _id: id },
      { $set: { name, role } },
      { runValidators: true },
    );
    if (matchedCount === 0) throw new Error("The member does not exist");
  });
}

/** Throws unless every id belongs to a member. For other data functions, once connected. */
export async function requireMembers(memberIds: string[]): Promise<void> {
  const ids = [...new Set(memberIds)];
  if ((await MemberModel.countDocuments({ _id: { $in: ids } })) !== ids.length)
    throw new Error("The member does not exist");
}
