import mongoose, { Schema, Document } from "mongoose";

export interface IAppointment extends Document {
  client: mongoose.Schema.Types.ObjectId;
  therapist: mongoose.Schema.Types.ObjectId;
  date: Date;
  time: string;
  status: "pending" | "confirmed" | "cancelled" | "completed";
  issue: string;
  videoCall: boolean;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const AppointmentSchema: Schema = new Schema(
  {
    client: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    therapist: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    date: {
      type: Date,
      required: true,
    },
    time: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      enum: ["pending", "confirmed", "cancelled", "completed"],
      default: "pending",
    },
    issue: {
      type: String,
      required: true,
    },
    videoCall: {
      type: Boolean,
      default: false,
    },
    notes: {
      type: String,
    },
  },
  { timestamps: true }
);

export default mongoose.models.Appointment ||
  mongoose.model<IAppointment>("Appointment", AppointmentSchema);
