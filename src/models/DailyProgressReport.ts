import mongoose, { Schema, Document, Model } from "mongoose";

export interface IDailyProgressReport extends Document {
  projectId: string;
  projectTitle?: string;
  taskId?: string;
  taskTitle?: string;
  memberId: string;
  memberName: string;
  date: Date;
  workedOn: string;
  completedWork: string;
  progressPercent: number;
  hoursWorked?: number;
  blockers?: string;
  nextSteps?: string;
  attachments: { name: string; url: string }[];
  visibility: "internal" | "team_only" | "admin_only" | "client_visible";
  clientVisible: boolean;
  reviewStatus: "submitted" | "approved" | "revision_requested";
  reviewedBy?: string;
  reviewNote?: string;
  reviewedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const DailyProgressReportSchema = new Schema<IDailyProgressReport>(
  {
    projectId: { type: String, required: true, index: true },
    projectTitle: { type: String },
    taskId: { type: String, index: true },
    taskTitle: { type: String },
    memberId: { type: String, required: true, index: true },
    memberName: { type: String, required: true },
    date: { type: Date, default: Date.now, index: true },
    workedOn: { type: String, required: true },
    completedWork: { type: String, default: "" },
    progressPercent: { type: Number, default: 0, min: 0, max: 100 },
    hoursWorked: { type: Number },
    blockers: { type: String },
    nextSteps: { type: String },
    attachments: [{ name: { type: String }, url: { type: String } }],
    visibility: {
      type: String,
      enum: ["internal", "team_only", "admin_only", "client_visible"],
      default: "internal",
      index: true,
    },
    clientVisible: { type: Boolean, default: false, index: true },
    reviewStatus: {
      type: String,
      enum: ["submitted", "approved", "revision_requested"],
      default: "submitted",
      index: true,
    },
    reviewedBy: { type: String },
    reviewNote: { type: String },
    reviewedAt: { type: Date },
  },
  { timestamps: true }
);

export const DailyProgressReport: Model<IDailyProgressReport> =
  mongoose.models.DailyProgressReport ||
  mongoose.model<IDailyProgressReport>("DailyProgressReport", DailyProgressReportSchema);
