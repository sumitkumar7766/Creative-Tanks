import mongoose, { Schema, Document, Model } from "mongoose";

export interface IEventCollaboration extends Document {
  eventId: string;
  kind: "discussion" | "announcement" | "meeting" | "activity";
  title?: string;
  message: string;
  authorId: string;
  authorName: string;
  authorRole: "admin" | "team";
  mentions: string[];
  attachments: { name: string; url: string }[];
  relatedTaskId?: string;
  visibility: "team" | "internal_admin";
  isPinned: boolean;
  // Meeting-specific fields
  meetingDate?: Date;
  meetingLink?: string;
  attendees: string[];
  decisions: string[];
  actionItems: { id: string; text: string; ownerName?: string; done: boolean }[];
  // Activity-specific fields
  activityType?: string;
  createdAt: Date;
  updatedAt: Date;
}

const EventCollaborationSchema = new Schema<IEventCollaboration>(
  {
    eventId: { type: String, required: true, index: true },
    kind: {
      type: String,
      enum: ["discussion", "announcement", "meeting", "activity"],
      required: true,
      index: true,
    },
    title: { type: String, default: "" },
    message: { type: String, required: true },
    authorId: { type: String, required: true },
    authorName: { type: String, required: true },
    authorRole: { type: String, enum: ["admin", "team"], default: "team" },
    mentions: [{ type: String }],
    attachments: [
      {
        name: { type: String, required: true },
        url: { type: String, required: true },
      },
    ],
    relatedTaskId: { type: String },
    visibility: {
      type: String,
      enum: ["team", "internal_admin"],
      default: "team",
      index: true,
    },
    isPinned: { type: Boolean, default: false },
    meetingDate: { type: Date },
    meetingLink: { type: String },
    attendees: [{ type: String }],
    decisions: [{ type: String }],
    actionItems: [
      {
        id: { type: String, required: true },
        text: { type: String, required: true },
        ownerName: { type: String },
        done: { type: Boolean, default: false },
      },
    ],
    activityType: { type: String },
  },
  { timestamps: true }
);

EventCollaborationSchema.index({ eventId: 1, kind: 1, createdAt: -1 });

export const EventCollaboration: Model<IEventCollaboration> =
  mongoose.models.EventCollaboration ||
  mongoose.model<IEventCollaboration>("EventCollaboration", EventCollaborationSchema);
