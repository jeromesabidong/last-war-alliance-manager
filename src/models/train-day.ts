import "server-only";
import { Schema, type InferSchemaType } from "mongoose";
import { defineModel } from "@/models/define-model";

const conductorSchema = new Schema(
  {
    member: { type: Schema.Types.ObjectId, ref: "Member", required: true },
    // Set when this conductor handed the role to another member.
    passedTo: { type: Schema.Types.ObjectId, ref: "Member" },
  },
  { _id: false },
);

const trainDaySchema = new Schema(
  {
    // The server day, as YYYY-MM-DD.
    _id: { type: String, required: true },
    // One or two, checked by the collection's validator.
    conductors: { type: [conductorSchema], required: true },
  },
  { collection: "trainDays", timestamps: true, versionKey: false },
);

type TrainDayDocument = InferSchemaType<typeof trainDaySchema>;

export const TrainDayModel = defineModel<TrainDayDocument>("TrainDay", trainDaySchema);
