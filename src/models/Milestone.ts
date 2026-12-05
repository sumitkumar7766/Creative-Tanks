import mongoose, { Schema, Document, Model } from "mongoose";

export const MILESTONE_STATUSES = [
  "Upcoming",
  "In Progress",
  "Completed",
  "Awaiting Client Approval",
  "Approved",
  "Delayed",
  "Blocked",
] as const;

export interface IMilestone extends Document {
  projectId: string;
  name: string;
  description: string;
  sequence: number;
  startDate?: Date;
  dueDate?: Date;
  completionDate?: Date;
  weight: number;
  status: (typeof MILESTONE_STATUSES)[number];
  responsibleTeam: string[];
  requiresClientApproval: boolean;
  clientVisible: boolean;
  attachments: { name: string; url: string }[];
  notes?: string;
  approvalDecision?: {
    decision: "approved" | "rejected" | "revision_requested";
    comment?: string;
    decidedBy: string;
    decidedByName?: string;
    decidedAt: Date;
  };
  createdAt: Date;
  updatedAt: Date;
}

const MilestoneSchema = new Schema<IMilestone>(
  {
    projectId: { type: String, required: true, index: true },
    name: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    sequence: { type: Number, default: 1 },
    startDate: { type: Date },
    dueDate: { type: Date, index: true },
    completionDate: { type: Date },
    weight: { type: Number, default: 20, min: 1, max: 100 },
    status: { type: String, enum: MILESTONE_STATUSES, default: "Upcoming", index: true },
    responsibleTeam: [{ type: String }],
    requiresClientApproval: { type: Boolean, default: false },
    clientVisible: { type: Boolean, default: true, index: true },
    attachments: [{ name: { type: String }, url: { type: String } }],
    notes: { type: String },
    approvalDecision: {
      decision: { type: String, enum: ["approved", "rejected", "revision_requested"] },
      comment: { type: String },
      decidedBy: { type: String },
      decidedByName: { type: String },
      decidedAt: { type: Date },
    },
  },
  { timestamps: true }
);

MilestoneSchema.index({ projectId: 1, clientVisible: 1, sequence: 1 });

export const Milestone: Model<IMilestone> =
  mongoose.models.Milestone || mongoose.model<IMilestone>("Milestone", MilestoneSchema);
