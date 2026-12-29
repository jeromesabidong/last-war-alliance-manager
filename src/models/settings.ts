import "server-only";
import { Schema, type InferSchemaType } from "mongoose";
import { defineModel } from "@/models/define-model";

// A single document. The collection's validator only accepts this _id.
export const SETTINGS_ID = "app";

const settingsSchema = new Schema(
  {
    _id: { type: String, required: true },
    allianceName: { type: String, required: true },
    serverNumber: { type: Number, required: true },
    // Monday of the week marked as a save week, as YYYY-MM-DD in server time.
    saveWeek: String,
  },
  { collection: "settings", timestamps: true, versionKey: false },
);

type SettingsDocument = InferSchemaType<typeof settingsSchema>;

export const SettingsModel = defineModel<SettingsDocument>("Settings", settingsSchema);
