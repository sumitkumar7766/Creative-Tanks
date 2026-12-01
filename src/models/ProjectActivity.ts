import mongoose, { Schema, Document, Model } from "mongoose";

export interface IProjectActivity extends Document {
  projectId: string;
  actorId: string;
  actorName: string;
  actorRole: string;
  eventType: string;
  title: string;
  summary: string;
  status?: string;
  attachment?: string;
  visibility: "internal" | "team_only" | "admin_only" | "client_visible";
  createdAt: Date;
  updatedAt: Date;
}

const ProjectActivitySchema = new Schema<IProjectActivity>(
  {
    projectId: { type: String, required: true, index: true },
    actorId: { type: String, required: true },
    actorName: { type: String, required: true },
    actorRole: { type: String, required: true },
    eventType: { type: String, required: true, index: true },
    title: { type: String, required: true },
    summary: { type: String, required: true },
    status: { type: String },
    attachment: { type: String },
    visibility: {
      type: String,
      enum: ["internal", "team_only", "admin_only", "client_visible"],
      default: "internal",
      index: true,
    },
  },
  { timestamps: true }
);

export const ProjectActivity: Model<IProjectActivity> =
  mongoose.models.ProjectActivity ||
  mongoose.model<IProjectActivity>("ProjectActivity", ProjectActivitySchema);
