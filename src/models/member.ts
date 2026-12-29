import "server-only";
import { Schema, type InferSchemaType } from "mongoose";
import { ROLES } from "@/lib/roles";
import { defineModel } from "@/models/define-model";

const memberSchema = new Schema(
  {
    name: { type: String, required: true },
    role: { type: String, enum: ROLES, required: true },
  },
  { collection: "members", timestamps: true, versionKey: false },
);

type MemberDocument = InferSchemaType<typeof memberSchema>;

export const MemberModel = defineModel<MemberDocument>("Member", memberSchema);
