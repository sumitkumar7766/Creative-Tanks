import mongoose, { Schema, Document, Model } from "mongoose";

export const EVENT_TASK_STATUSES = [
  "Backlog",
  "To Do",
  "Assigned",
  "In Progress",
  "Under Review",
  "Revision Required",
  "Completed",
  "Blocked",
  "On Hold",
  "Cancelled",
] as const;

export const EVENT_TASK_PRIORITIES = ["Low", "Normal", "High", "Urgent"] as const;

export interface IEventTask extends Document {
  eventId: string;
  linkedProjectId?: string;
  title: string;
  description: string;
  category: string;
  priority: (typeof EVENT_TASK_PRIORITIES)[number];
  status: (typeof EVENT_TASK_STATUSES)[number];
  weight: number;
  progress: number;

  createdById: string;
  createdByName: string;
  createdByRole: "admin" | "team";

  assignedTo: string[];
  assignedNames: string[];
  reviewerId?: string;
  reviewerName?: string;

  startDate?: Date;
  dueDate?: Date;
  estimatedHours?: number;
  actualHours?: number;

  checklist: { id: string; text: string; completed: boolean }[];
  dependencies: string[];
  attachments: { name: string; url: string; uploadedBy?: string; uploadedAt: Date }[];
  referenceLinks: { label: string; url: string }[];
  internalNotes?: string;
  blockerReason?: string;
  helpRequested?: boolean;
  helpRequestNote?: string;
  reviewNote?: string;
  reviewedByName?: string;
  reviewedAt?: Date;
  completedAt?: Date;

  comments: {
    id: string;
    authorId: string;
    authorName: string;
    authorRole: string;
    message: string;
    mentions: string[];
    createdAt: Date;
  }[];

  workLogs: {
    id: string;
    memberId: string;
    memberName: string;
    hours: number;
    summary: string;
    loggedAt: Date;
  }[];

  history: {
    action: string;
    actorId: string;
    actorName: string;
    detail: string;
    at: Date;
  }[];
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

const EventTaskSchema = new Schema<IEventTask>(
  {
    eventId: { type: String, required: true, index: true },
    linkedProjectId: { type: String, default: "" },
    title: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    category: { type: String, default: "Development", index: true },
    priority: { type: String, enum: EVENT_TASK_PRIORITIES, default: "Normal", index: true },
    status: { type: String, enum: EVENT_TASK_STATUSES, default: "To Do", index: true },
    weight: { type: Number, default: 1, min: 1, max: 10 },
    progress: { type: Number, default: 0, min: 0, max: 100 },

    createdById: { type: String, required: true },
    createdByName: { type: String, required: true },
    createdByRole: { type: String, enum: ["admin", "team"], default: "admin" },

    assignedTo: [{ type: String, index: true }],
    assignedNames: [{ type: String }],
    reviewerId: { type: String, default: "" },
    reviewerName: { type: String, default: "" },

    startDate: { type: Date },
    dueDate: { type: Date, index: true },
    estimatedHours: { type: Number, default: 0 },
    actualHours: { type: Number, default: 0 },

    checklist: [
      {
        id: { type: String, required: true },
        text: { type: String, required: true },
        completed: { type: Boolean, default: false },
      },
    ],
    dependencies: [{ type: String }],
    attachments: [
      {
        name: { type: String, required: true },
        url: { type: String, required: true },
        uploadedBy: { type: String },
        uploadedAt: { type: Date, default: Date.now },
      },
    ],
    referenceLinks: [
      {
        label: { type: String, required: true },
        url: { type: String, required: true },
      },
    ],
    internalNotes: { type: String, default: "" },
    blockerReason: { type: String, default: "" },
    helpRequested: { type: Boolean, default: false },
    helpRequestNote: { type: String, default: "" },
    reviewNote: { type: String, default: "" },
    reviewedByName: { type: String },
    reviewedAt: { type: Date },
    completedAt: { type: Date },

    comments: [
      {
        id: { type: String, required: true },
        authorId: { type: String, required: true },
        authorName: { type: String, required: true },
        authorRole: { type: String, required: true },
        message: { type: String, required: true },
        mentions: [{ type: String }],
        createdAt: { type: Date, default: Date.now },
      },
    ],
    workLogs: [
      {
        id: { type: String, required: true },
        memberId: { type: String, required: true },
        memberName: { type: String, required: true },
        hours: { type: Number, required: true, min: 0 },
        summary: { type: String, required: true },
        loggedAt: { type: Date, default: Date.now },
      },
    ],
    history: [
      {
        action: { type: String, required: true },
        actorId: { type: String, required: true },
        actorName: { type: String, required: true },
        detail: { type: String, required: true },
        at: { type: Date, default: Date.now },
      },
    ],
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

EventTaskSchema.index({ eventId: 1, status: 1, dueDate: 1 });

export const EventTask: Model<IEventTask> =
  mongoose.models.EventTask || mongoose.model<IEventTask>("EventTask", EventTaskSchema);
