import "server-only";
import { Schema, type InferSchemaType } from "mongoose";
import { WEEKDAYS } from "@/lib/time";
import { defineModel } from "@/models/define-model";

const armsRaceSchema = new Schema(
  {
    event: { type: String, required: true },
    startHour: { type: Number, required: true },
    endHour: { type: Number, required: true },
  },
  { _id: false },
);

// One document per weekday. The migration creates all seven.
const duelDaySchema = new Schema(
  {
    _id: { type: String, enum: WEEKDAYS, required: true },
    theme: { type: String, required: true },
    points: { type: [String], required: true },
    prepare: { type: [String], required: true },
    steps: { type: [String], required: true },
    warning: String,
    armsRace: armsRaceSchema,
  },
  { collection: "duelDays", timestamps: true, versionKey: false },
);

type DuelDayDocument = InferSchemaType<typeof duelDaySchema>;

export const DuelDayModel = defineModel<DuelDayDocument>("DuelDay", duelDaySchema);
