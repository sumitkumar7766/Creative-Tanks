import mongoose, { Schema, Document, Model } from "mongoose";

export const PROJECT_FILE_CATEGORIES = [
  "UI/UX",
  "Documents",
  "Designs",
  "Development",
  "Reports",
  "Testing",
  "Deliverables",
  "Final Assets",
] as const;

export interface IProjectFile extends Document {
  name: string;
  fileType: string;
  url: string;
  projectId: string;
  category: (typeof PROJECT_FILE_CATEGORIES)[number];
  uploadedBy: string;
  uploadedByName: string;
  uploadedByRole: "admin" | "team" | "client";
  visibility: "internal" | "team_only" | "admin_only" | "client_visible";
  version: string;
  description?: string;
  createdAt: Date;
  updatedAt: Date;
}

const ProjectFileSchema = new Schema<IProjectFile>(
  {
    name: { type: String, required: true, trim: true },
    fileType: { type: String, default: "document" },
    url: { type: String, required: true },
    projectId: { type: String, required: true, index: true },
    category: {
      type: String,
      enum: PROJECT_FILE_CATEGORIES,
      default: "Documents",
      index: true,
    },
    uploadedBy: { type: String, required: true },
    uploadedByName: { type: String, required: true },
    uploadedByRole: { type: String, enum: ["admin", "team", "client"], default: "admin" },
    visibility: {
      type: String,
      enum: ["internal", "team_only", "admin_only", "client_visible"],
      default: "internal",
      index: true,
    },
    version: { type: String, default: "v1.0" },
    description: { type: String },
  },
  { timestamps: true }
);

export const ProjectFile: Model<IProjectFile> =
  mongoose.models.ProjectFile || mongoose.model<IProjectFile>("ProjectFile", ProjectFileSchema);
