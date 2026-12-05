import mongoose, { Schema, Document, Model } from "mongoose";

export const TASK_STATUSES = [
  "Assigned",
  "To Do",
  "In Progress",
  "Under Review",
  "Revision Required",
  "Completed",
  "Blocked",
] as const;

export const TASK_PRIORITIES = ["Low", "Normal", "High", "Urgent"] as const;

export interface ITask extends Document {
  title: string;
  description: string;
  projectId: string;
  projectTitle?: string;
  assignedTo: string[];
  assignedNames: string[];
  assignedBy: string;
  assignedByName?: string;
  priority: (typeof TASK_PRIORITIES)[number];
  status: (typeof TASK_STATUSES)[number];
  progress: number;
  startDate?: Date;
  dueDate?: Date;
  estimatedHours?: number;
  actualHours?: number;
  dependencies: string[];
  checklist: { id: string; text: string; completed: boolean }[];
  attachments: { name: string; url: string; uploadedAt: Date }[];
  comments: {
    authorId: string;
    authorName: string;
    authorRole: string;
    message: string;
    visibility: "internal" | "team_only" | "admin_only" | "client_visible";
    createdAt: Date;
  }[];
  blockerReason?: string;
  completionRequirements?: string;
  visibility: "internal" | "team_only" | "admin_only" | "client_visible";
  clientVisible: boolean;
  completedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const TaskSchema = new Schema<ITask>(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    projectId: { type: String, required: true, index: true },
    projectTitle: { type: String },
    assignedTo: [{ type: String, index: true }],
    assignedNames: [{ type: String }],
    assignedBy: { type: String, required: true },
    assignedByName: { type: String },
    priority: { type: String, enum: TASK_PRIORITIES, default: "Normal", index: true },
    status: { type: String, enum: TASK_STATUSES, default: "Assigned", index: true },
    progress: { type: Number, default: 0, min: 0, max: 100 },
    startDate: { type: Date },
    dueDate: { type: Date, index: true },
    estimatedHours: { type: Number },
    actualHours: { type: Number },
    dependencies: [{ type: String }],
    checklist: [
      {
        id: { type: String, required: true },
        text: { type: String, required: true },
        completed: { type: Boolean, default: false },
      },
    ],
    attachments: [
      {
        name: { type: String, required: true },
        url: { type: String, required: true },
        uploadedAt: { type: Date, default: Date.now },
      },
    ],
    comments: [
      {
        authorId: { type: String, required: true },
        authorName: { type: String, required: true },
        authorRole: { type: String, required: true },
        message: { type: String, required: true },
        visibility: {
          type: String,
          enum: ["internal", "team_only", "admin_only", "client_visible"],
          default: "internal",
        },
        createdAt: { type: Date, default: Date.now },
      },
    ],
    blockerReason: { type: String },
    completionRequirements: { type: String },
    visibility: {
      type: String,
      enum: ["internal", "team_only", "admin_only", "client_visible"],
      default: "internal",
      index: true,
    },
    clientVisible: { type: Boolean, default: false, index: true },
    completedAt: { type: Date },
  },
  { timestamps: true }
);

TaskSchema.index({ assignedTo: 1, status: 1, dueDate: 1 });
TaskSchema.index({ projectId: 1, status: 1 });

export const Task: Model<ITask> = mongoose.models.Task || mongoose.model<ITask>("Task", TaskSchema);
