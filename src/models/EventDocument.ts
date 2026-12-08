import mongoose, { Schema, Document, Model } from "mongoose";

export const EVENT_DOC_CATEGORIES = [
  "Event Guidelines",
  "Registration Documents",
  "Identity / Eligibility Documents",
  "Problem Statements",
  "Research",
  "PPT",
  "Project Reports",
  "Designs",
  "Source Code Links",
  "Demo Videos",
  "Submission Proof",
  "Certificates",
  "Results",
  "Other Documents",
] as const;

export interface IEventDocument extends Document {
  eventId: string;
  relatedTaskId?: string;
  fileName: string;
  fileUrl: string;
  fileType?: string;
  description?: string;
  category: (typeof EVENT_DOC_CATEGORIES)[number];
  uploadedById: string;
  uploadedByName: string;
  uploadedByRole: "admin" | "team";
  version: number;
  versionHistory: {
    version: number;
    fileUrl: string;
    fileName: string;
    uploadedByName: string;
    uploadedAt: Date;
    note?: string;
  }[];
  visibility: "team" | "coordinators_only" | "admin_only";
  isSensitive: boolean;
  approvalStatus: "pending" | "approved" | "rejected";
  approvedByName?: string;
  appreciations?: {
    id: string;
    emoji: string;
    message: string;
    byId: string;
    byName: string;
    byRole: "admin" | "team_leader";
    createdAt: Date;
  }[];
  createdAt: Date;
  updatedAt: Date;
}

const EventDocumentSchema = new Schema<IEventDocument>(
  {
    eventId: { type: String, required: true, index: true },
    relatedTaskId: { type: String, index: true },
    fileName: { type: String, required: true, trim: true },
    fileUrl: { type: String, required: true },
    fileType: { type: String, default: "file" },
    description: { type: String, default: "" },
    category: { type: String, enum: EVENT_DOC_CATEGORIES, default: "Other Documents", index: true },
    uploadedById: { type: String, required: true },
    uploadedByName: { type: String, required: true },
    uploadedByRole: { type: String, enum: ["admin", "team"], default: "team" },
    version: { type: Number, default: 1 },
    versionHistory: [
      {
        version: { type: Number, required: true },
        fileUrl: { type: String, required: true },
        fileName: { type: String, required: true },
        uploadedByName: { type: String, required: true },
        uploadedAt: { type: Date, default: Date.now },
        note: { type: String },
      },
    ],
    visibility: {
      type: String,
      enum: ["team", "coordinators_only", "admin_only"],
      default: "team",
      index: true,
    },
    isSensitive: { type: Boolean, default: false },
    approvalStatus: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "approved",
      index: true,
    },
    approvedByName: { type: String },
    appreciations: [
      {
        id: { type: String, required: true },
        emoji: { type: String, required: true },
        message: { type: String, default: "" },
        byId: { type: String, required: true },
        byName: { type: String, required: true },
        byRole: { type: String, enum: ["admin", "team_leader"], default: "admin" },
        createdAt: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
);

export const EventDocument: Model<IEventDocument> =
  mongoose.models.EventDocument ||
  mongoose.model<IEventDocument>("EventDocument", EventDocumentSchema);
