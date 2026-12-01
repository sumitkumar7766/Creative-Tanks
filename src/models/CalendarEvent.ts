import mongoose, { Schema, Document, Model } from "mongoose";

export interface ICalendarEvent extends Document {
  title: string;
  description?: string;
  eventType:
    | "project_deadline"
    | "milestone"
    | "task_deadline"
    | "client_meeting"
    | "hackathon"
    | "followup";
  startDate: Date;
  endDate?: Date;
  projectId?: string;
  memberIds: string[];
  createdBy: string;
  visibility: "admin_only" | "team" | "client_visible";
  createdAt: Date;
  updatedAt: Date;
}

const CalendarEventSchema = new Schema<ICalendarEvent>(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String },
    eventType: {
      type: String,
      enum: [
        "project_deadline",
        "milestone",
        "task_deadline",
        "client_meeting",
        "hackathon",
        "followup",
      ],
      default: "client_meeting",
      index: true,
    },
    startDate: { type: Date, required: true, index: true },
    endDate: { type: Date },
    projectId: { type: String, index: true },
    memberIds: [{ type: String, index: true }],
    createdBy: { type: String, required: true },
    visibility: { type: String, enum: ["admin_only", "team", "client_visible"], default: "team" },
  },
  { timestamps: true }
);

export const CalendarEvent: Model<ICalendarEvent> =
  mongoose.models.CalendarEvent ||
  mongoose.model<ICalendarEvent>("CalendarEvent", CalendarEventSchema);
