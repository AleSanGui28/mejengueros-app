import { Schema, model, models, Types } from "mongoose";

export type Role = "field" | "goalkeeper";
export type EnrollStatus = "confirmed" | "waitlist";
export type EventState = "scheduled" | "open" | "locked" | "closed";

export interface IEnrollment {
  _id?: Types.ObjectId;
  name: string;
  role: Role;
  status: EnrollStatus;
  deviceKey?: string;
  createdAt?: Date;
}

export interface IEvent {
  _id?: Types.ObjectId;
  groupId: Types.ObjectId;
  title: string;
  when: Date;
  location?: string;
  slots: { field: number; goalkeeper: number };
  enrollments: IEnrollment[];
  state: EventState;
  publicCode: string;
  createdFromTemplateId?: Types.ObjectId | null;
}

const EnrollmentSchema = new Schema<IEnrollment>({
  name: { type: String, required: true, trim: true },
  role: { type: String, enum: ["field", "goalkeeper"], required: true },
  status: { type: String, enum: ["confirmed", "waitlist"], required: true },
  deviceKey: String,
  createdAt: { type: Date, default: Date.now },
});

const EventSchema = new Schema<IEvent>(
  {
    groupId: {
      type: Schema.Types.ObjectId,
      ref: "Group",
      required: true,
      index: true,
    },
    title: { type: String, required: true },
    when: { type: Date, required: true, index: true },
    location: String,
    slots: {
      field: { type: Number, default: 12 },
      goalkeeper: { type: Number, default: 2 },
    },
    enrollments: [EnrollmentSchema],
    state: {
      type: String,
      enum: ["scheduled", "open", "locked", "closed"],
      default: "open",
      index: true,
    },
    publicCode: { type: String, unique: true, index: true },
    createdFromTemplateId: {
      type: Schema.Types.ObjectId,
      ref: "RecurringTemplate",
    },
  },
  { timestamps: true }
);

export default models.Event<IEvent> || model<IEvent>("Event", EventSchema);
