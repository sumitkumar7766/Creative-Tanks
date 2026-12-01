import mongoose, { Schema, Document, Model } from "mongoose";

export interface IAnalyticsEvent extends Document {
  eventType:
    | "page_view"
    | "project_view"
    | "service_view"
    | "achievement_view"
    | "pricing_view"
    | "builder_start"
    | "builder_step"
    | "builder_complete"
    | "enquiry_submit"
    | "whatsapp_click"
    | "email_click"
    | "package_click"
    | "project_click";
  path: string;
  entitySlug?: string;
  sessionId?: string;
  referrer?: string;
  metadata?: Record<string, any>;
  ip?: string;
  userAgent?: string;
  createdAt: Date;
}

const AnalyticsEventSchema = new Schema<IAnalyticsEvent>(
  {
    eventType: { type: String, required: true, index: true },
    path: { type: String, required: true, index: true },
    entitySlug: { type: String, index: true },
    sessionId: { type: String, index: true },
    referrer: { type: String },
    metadata: { type: Schema.Types.Mixed },
    ip: { type: String },
    userAgent: { type: String },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

AnalyticsEventSchema.index({ createdAt: -1 });

export const AnalyticsEvent: Model<IAnalyticsEvent> =
  mongoose.models.AnalyticsEvent ||
  mongoose.model<IAnalyticsEvent>("AnalyticsEvent", AnalyticsEventSchema);
