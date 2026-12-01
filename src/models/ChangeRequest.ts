import mongoose, { Schema, Document, Model } from "mongoose";

export interface IChangeRequest extends Document {
  title: string;
  description: string;
  requestedBy: string;
  requestedByName: string;
  projectId: string;
  priority: "Low" | "Normal" | "High" | "Urgent";
  attachments: { name: string; url: string }[];
  estimatedAdditionalCost?: number;
  estimatedAdditionalDays?: number;
  adminDecision?: string;
  clientApproval?: "pending" | "accepted" | "rejected" | "clarification_needed";
  status: "Submitted" | "Under Review" | "Quoted" | "Approved" | "Rejected" | "Implemented";
  createdAt: Date;
  updatedAt: Date;
}

const ChangeRequestSchema = new Schema<IChangeRequest>(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    requestedBy: { type: String, required: true, index: true },
    requestedByName: { type: String, required: true },
    projectId: { type: String, required: true, index: true },
    priority: { type: String, enum: ["Low", "Normal", "High", "Urgent"], default: "Normal" },
    attachments: [{ name: { type: String }, url: { type: String } }],
    estimatedAdditionalCost: { type: Number },
    estimatedAdditionalDays: { type: Number },
    adminDecision: { type: String },
    clientApproval: {
      type: String,
      enum: ["pending", "accepted", "rejected", "clarification_needed"],
      default: "pending",
    },
    status: {
      type: String,
      enum: ["Submitted", "Under Review", "Quoted", "Approved", "Rejected", "Implemented"],
      default: "Submitted",
      index: true,
    },
  },
  { timestamps: true }
);

export const ChangeRequest: Model<IChangeRequest> =
  mongoose.models.ChangeRequest ||
  mongoose.model<IChangeRequest>("ChangeRequest", ChangeRequestSchema);
