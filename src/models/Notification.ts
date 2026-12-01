import mongoose, { Schema, Document, Model } from "mongoose";

export interface INotification extends Document {
  type:
    | "new_enquiry"
    | "followup_due"
    | "project_published"
    | "media_error"
    | "testimonial_pending"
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
    type: {
      type: String,
      enum: [
        "new_enquiry",
        "followup_due",
        "project_published",
        "media_error",
        "testimonial_pending",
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

export const Notification: Model<INotification> =
  mongoose.models.Notification || mongoose.model<INotification>("Notification", NotificationSchema);
