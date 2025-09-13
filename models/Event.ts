import { Schema, model, models, Types } from "mongoose";

export type Role = "field" | "goalkeeper";
export type EnrollStatus = "confirmed" | "waitlist";
export type EventState = "scheduled" | "open" | "locked" | "closed";

const EnrollmentSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    role: { type: String, enum: ["field", "goalkeeper"], required: true },
    status: { type: String, enum: ["confirmed", "waitlist"], required: true },
    deviceKey: { type: String }, // optional: to prevent duplicates per device
    createdAt: { type: Date, default: Date.now },
  },
  { _id: true }
);

const EventSchema = new Schema(
  {
    groupId: {
      type: Types.ObjectId,
      ref: "Group",
      required: true,
      index: true,
    },
    title: { type: String, required: true },
    when: { type: Date, required: true, index: true },
    location: { type: String },

    slots: {
      field: { type: Number, default: 12 },
      goalkeeper: { type: Number, default: 2 },
    },

    enrollments: [EnrollmentSchema], // confirmed + waitlist (FIFO by createdAt)
    state: {
      type: String,
      enum: ["scheduled", "open", "locked", "closed"],
      default: "open",
      index: true,
    },

    publicCode: { type: String, unique: true, index: true }, // used in /e/[code]
    createdFromTemplateId: { type: Types.ObjectId, ref: "RecurringTemplate" },
  },
  { timestamps: true }
);

export type EnrollmentDoc = typeof EnrollmentSchema extends infer T
  ? any
  : never;
export default models.Event || model("Event", EventSchema);
