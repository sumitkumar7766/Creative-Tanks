import mongoose, { Schema, Document, Model } from "mongoose";

export const RISK_CATEGORIES = [
  "Technical",
  "Resource",
  "Deadline",
  "Client Dependency",
  "Scope",
  "Integration",
  "Deployment",
  "Other",
] as const;

export interface IProjectRisk extends Document {
  title: string;
  description: string;
  category: (typeof RISK_CATEGORIES)[number];
  severity: "Low" | "Medium" | "High" | "Critical";
  likelihood: "Low" | "Medium" | "High";
  projectId: string;
  ownerId?: string;
  ownerName?: string;
  mitigation: string;
  status: "Identified" | "Monitoring" | "Mitigated" | "Resolved";
  visibility: "internal" | "client_visible";
  createdAt: Date;
  updatedAt: Date;
}

const ProjectRiskSchema = new Schema<IProjectRisk>(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    category: { type: String, enum: RISK_CATEGORIES, default: "Technical" },
    severity: { type: String, enum: ["Low", "Medium", "High", "Critical"], default: "Medium", index: true },
    likelihood: { type: String, enum: ["Low", "Medium", "High"], default: "Medium" },
    projectId: { type: String, required: true, index: true },
    ownerId: { type: String },
    ownerName: { type: String },
    mitigation: { type: String, default: "" },
    status: {
      type: String,
      enum: ["Identified", "Monitoring", "Mitigated", "Resolved"],
      default: "Identified",
      index: true,
    },
    visibility: { type: String, enum: ["internal", "client_visible"], default: "internal" },
  },
  { timestamps: true }
);

export const ProjectRisk: Model<IProjectRisk> =
  mongoose.models.ProjectRisk || mongoose.model<IProjectRisk>("ProjectRisk", ProjectRiskSchema);
