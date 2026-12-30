import "server-only";
import { Schema, type InferSchemaType } from "mongoose";
import { defineModel } from "@/models/define-model";

const changeSchema = new Schema(
  {
    // 1 for a count that went up or a day that was set, -1 for the opposite.
    change: { type: Number, enum: [1, -1], required: true },
    // The server day that was set or cleared, as YYYY-MM-DD.
    date: String,
    // Set when the whole tracker was removed from the member.
    removed: Boolean,
    at: { type: Date, required: true },
  },
  { _id: false },
);

// The log is kept in the same document, so a change and its log entry are saved together.
const trackerMemberSchema = new Schema(
  {
    tracker: { type: Schema.Types.ObjectId, ref: "Tracker", required: true },
    member: { type: Schema.Types.ObjectId, ref: "Member", required: true },
    // A count tracker has only `count`, a date tracker only `dates`.
    count: Number,
    dates: { type: [String], default: undefined },
    log: { type: [changeSchema], required: true },
    // Set while the tracker is removed from the member. The record stays for its log.
    removedAt: Date,
  },
  { collection: "trackerMembers", timestamps: true, versionKey: false },
);

type TrackerMemberDocument = InferSchemaType<typeof trackerMemberSchema>;

export const TrackerMemberModel = defineModel<TrackerMemberDocument>(
  "TrackerMember",
  trackerMemberSchema,
);
