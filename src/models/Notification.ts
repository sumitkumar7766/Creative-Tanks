import mongoose, { Schema, Document, Model } from "mongoose";

export interface INotification extends Document {
  recipientType: "admin" | "client" | "team";
  recipientId?: string;
  channel: "portal" | "email" | "whatsapp";
  type:
    | "new_enquiry"
    | "followup_due"
    | "project_published"
    | "media_error"
    | "testimonial_pending"
    | "project_update"
    | "milestone_update"
    | "approval_requested"
    | "task_assigned"
    | "task_updated"
    | "feedback_received"
    | "project_delivered"
    | "review_requested"
    | "hackathon_update"
    | "system"
    | "admin_activity";
  title: string;
  message: string;
  link?: string;
  entityType?: string;
  entityId?: string;
  isRead: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const NotificationSchema = new Schema<INotification>(
  {
    recipientType: {
      type: String,
      enum: ["admin", "client", "team"],
      default: "admin",
      index: true,
    },
    recipientId: { type: String, index: true },
    channel: {
      type: String,
      enum: ["portal", "email", "whatsapp"],
      default: "portal",
    },
    type: {
      type: String,
      enum: [
        "new_enquiry",
        "followup_due",
        "project_published",
        "media_error",
        "testimonial_pending",
        "project_update",
        "milestone_update",
        "approval_requested",
        "task_assigned",
        "task_updated",
        "feedback_received",
        "project_delivered",
        "review_requested",
        "hackathon_update",
        "system",
        "admin_activity",
      ],
      default: "system",
      index: true,
    },
    title: { type: String, required: true },
    message: { type: String, required: true },
    link: { type: String },
    entityType: { type: String },
    entityId: { type: String },
    isRead: { type: Boolean, default: false, index: true },
  },
  { timestamps: true }
);

NotificationSchema.index({ recipientType: 1, recipientId: 1, isRead: 1, createdAt: -1 });

export const Notification: Model<INotification> =
  mongoose.models.Notification || mongoose.model<INotification>("Notification", NotificationSchema);
