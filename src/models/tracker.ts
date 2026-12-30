import "server-only";
import { Schema, type InferSchemaType } from "mongoose";
import { TRACKER_ICONS, TRACKER_KINDS, TRACKER_TYPES } from "@/lib/trackers";
import { defineModel } from "@/models/define-model";

const trackerSchema = new Schema(
  {
    name: { type: String, required: true },
    kind: { type: String, enum: TRACKER_KINDS, required: true },
    icon: { type: String, enum: TRACKER_ICONS, required: true },
    type: { type: String, enum: TRACKER_TYPES, required: true },
  },
  { collection: "trackers", timestamps: true, versionKey: false },
);

type TrackerDocument = InferSchemaType<typeof trackerSchema>;

export const TrackerModel = defineModel<TrackerDocument>("Tracker", trackerSchema);
