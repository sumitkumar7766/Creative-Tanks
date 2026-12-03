import mongoose, { Schema, Document, Model } from "mongoose";

export const EMAIL_DELIVERY_STATUSES = [
  "Queued",
  "Sending",
  "Sent",
  "Failed",
  "Bounced",
  "Delivery Delayed",
  "Deferred",
] as const;

export type EmailDeliveryStatus = (typeof EMAIL_DELIVERY_STATUSES)[number];

export interface IEmailLog extends Document {
  recipient: string;
  sender: string;
  subject: string;
  emailType: string;
  templateName?: string;
  relatedUserId?: string;
  relatedEntityType?: string;
  relatedEntityId?: string;
  resendEmailId?: string;
  provider: "resend";
  status: EmailDeliveryStatus;
  dedupeKey?: string;
  errorMessage?: string;
  isTest?: boolean;
  sentAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const EmailLogSchema = new Schema<IEmailLog>(
  {
    recipient: { type: String, required: true, lowercase: true, trim: true, index: true },
    sender: { type: String, required: true, trim: true },
    subject: { type: String, required: true, trim: true },
    emailType: { type: String, required: true, default: "notification", index: true },
    templateName: { type: String },
    relatedUserId: { type: String, index: true },
    relatedEntityType: { type: String },
    relatedEntityId: { type: String, index: true },
    resendEmailId: { type: String, index: true },
    provider: { type: String, enum: ["resend"], default: "resend" },
    status: {
      type: String,
      enum: EMAIL_DELIVERY_STATUSES,
      default: "Queued",
      index: true,
    },
    dedupeKey: { type: String, index: true },
    errorMessage: { type: String },
    isTest: { type: Boolean, default: false },
    sentAt: { type: Date },
  },
  { timestamps: true }
);

EmailLogSchema.index({ createdAt: -1 });

export const EmailLog: Model<IEmailLog> =
  mongoose.models.EmailLog || mongoose.model<IEmailLog>("EmailLog", EmailLogSchema);
