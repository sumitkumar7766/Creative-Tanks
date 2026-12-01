import mongoose, { Schema, Document, Model } from "mongoose";

export interface IActivityLog extends Document {
  action: string;
  userId?: string;
  userEmail: string;
  userRole?: string;
  entityType: string;
  entityId?: string;
  details: string;
  ip?: string;
  createdAt: Date;
}

const ActivityLogSchema = new Schema<IActivityLog>(
  {
    action: { type: String, required: true, index: true },
    userId: { type: String },
    userEmail: { type: String, required: true, index: true },
    userRole: { type: String },
    entityType: { type: String, default: "system", index: true },
    entityId: { type: String },
    details: { type: String, required: true },
    ip: { type: String },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

ActivityLogSchema.index({ createdAt: -1 });

export const ActivityLog: Model<IActivityLog> =
  mongoose.models.ActivityLog || mongoose.model<IActivityLog>("ActivityLog", ActivityLogSchema);
