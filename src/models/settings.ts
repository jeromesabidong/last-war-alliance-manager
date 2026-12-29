import "server-only";
import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

// A single document. The collection's validator only accepts this _id.
export const SETTINGS_ID = "app";

const settingsSchema = new Schema(
  {
    _id: { type: String, required: true },
    allianceName: { type: String, required: true },
    serverNumber: { type: Number, required: true },
  },
  { collection: "settings", timestamps: true, versionKey: false },
);

type SettingsDocument = InferSchemaType<typeof settingsSchema>;

export const SettingsModel: Model<SettingsDocument> =
  mongoose.models.Settings ?? mongoose.model<SettingsDocument>("Settings", settingsSchema);
