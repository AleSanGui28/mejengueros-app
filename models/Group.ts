import { Schema, model, models } from "mongoose";

const GroupSchema = new Schema(
  {
    name: { type: String, required: true },
    groupId: { type: String, required: true, unique: true, index: true }, // ej. "mejenga-miercoles"
    passwordHash: { type: String, required: true },
    timezone: { type: String, default: "America/Costa_Rica" },
    settings: {
      defaultSlots: {
        field: { type: Number, default: 12 },
        goalkeeper: { type: Number, default: 2 },
      },
      defaultLocation: String,
      open: {
        daysBefore: { type: Number, default: 2 },
        atHHmm: { type: String, default: "12:00" },
      },
      lockHoursBefore: { type: Number, default: 3 },
    },
    recoveryTokenHash: String,
  },
  { timestamps: true }
);

export default models.Group || model("Group", GroupSchema);
