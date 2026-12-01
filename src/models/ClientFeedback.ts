import mongoose, { Schema, Document, Model } from "mongoose";

export const FEEDBACK_TYPES = [
  "General feedback",
  "Design feedback",
  "Feature request",
  "Bug report",
  "Revision request",
  "Milestone approval",
] as const;

export interface IClientFeedback extends Document {
  projectId: string;
  clientId: string;
  clientName: string;
  feedbackType: (typeof FEEDBACK_TYPES)[number];
  message: string;
  relatedMilestoneId?: string;
  relatedMilestoneName?: string;
  relatedTaskId?: string;
  attachments: { name: string; url: string }[];
  status: "open" | "in_review" | "clarification_requested" | "resolved" | "converted_to_task";
  convertedTaskId?: string;
  replies: {
    authorId: string;
    authorName: string;
    authorRole: "admin" | "client";
    message: string;
    createdAt: Date;
  }[];
  createdAt: Date;
  updatedAt: Date;
}

const ClientFeedbackSchema = new Schema<IClientFeedback>(
  {
    projectId: { type: String, required: true, index: true },
    clientId: { type: String, required: true, index: true },
    clientName: { type: String, required: true },
    feedbackType: { type: String, enum: FEEDBACK_TYPES, default: "General feedback" },
    message: { type: String, required: true },
    relatedMilestoneId: { type: String },
    relatedMilestoneName: { type: String },
    relatedTaskId: { type: String },
    attachments: [{ name: { type: String }, url: { type: String } }],
    status: {
      type: String,
      enum: ["open", "in_review", "clarification_requested", "resolved", "converted_to_task"],
      default: "open",
      index: true,
    },
    convertedTaskId: { type: String },
    replies: [
      {
        authorId: { type: String, required: true },
        authorName: { type: String, required: true },
        authorRole: { type: String, enum: ["admin", "client"], required: true },
        message: { type: String, required: true },
        createdAt: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
);

export const ClientFeedback: Model<IClientFeedback> =
  mongoose.models.ClientFeedback ||
  mongoose.model<IClientFeedback>("ClientFeedback", ClientFeedbackSchema);
