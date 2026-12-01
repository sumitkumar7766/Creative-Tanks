import mongoose, { Schema, Document, Model } from "mongoose";

export interface IEnquiryNote {
  note: string;
  author: string;
  followUp?: Date;
  createdAt: Date;
}

export interface IEnquiry extends Document {
  enquiryId: string;
  name: string;
  email: string;
  phone: string;
  whatsapp?: string;
  company?: string;
  referenceUrl?: string;
  serviceCategory: string;
  selectedPackage?: string;
  description: string;
  additionalRequirements?: string;
  selectedFeatures: string[];
  integrations: string[];
  budget: string;
  timeline: string;
  estimatedPrice: number;
  pricingBreakdown?: {
    basePrice: number;
    featuresTotal: number;
    integrationsTotal: number;
    timelineMultiplier: number;
    discount: number;
    tax?: number;
  };
  customQuoteRequired: boolean;
  priority: "low" | "medium" | "high" | "urgent";
  source: "website" | "builder" | "contact_modal" | "service_page" | "whatsapp" | "instagram" | "linkedin" | "referral" | "other";
  status:
    | "new"
    | "contacted"
    | "discussion"
    | "quotation_sent"
    | "negotiation"
    | "converted"
    | "rejected"
    | "closed";
  assignedTo?: string;
  assignedToName?: string;
  followUpDate?: Date;
  convertedAt?: Date;
  convertedClientId?: string;
  linkedProjectId?: string;
  archived: boolean;
  internalNotes: IEnquiryNote[];
  ipAddress?: string;
  userAgent?: string;
  createdAt: Date;
  updatedAt: Date;
}

const EnquirySchema = new Schema<IEnquiry>(
  {
    enquiryId: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true, index: true },
    phone: { type: String, required: true, trim: true },
    whatsapp: { type: String, trim: true },
    company: { type: String, trim: true },
    referenceUrl: { type: String, trim: true },
    serviceCategory: { type: String, required: true, index: true },
    selectedPackage: { type: String },
    description: { type: String, required: true },
    additionalRequirements: { type: String },
    selectedFeatures: [{ type: String }],
    integrations: [{ type: String }],
    budget: { type: String, required: true },
    timeline: { type: String, required: true },
    estimatedPrice: { type: Number, required: true, default: 0 },
    pricingBreakdown: {
      basePrice: { type: Number },
      featuresTotal: { type: Number },
      integrationsTotal: { type: Number },
      timelineMultiplier: { type: Number },
      discount: { type: Number },
      tax: { type: Number },
    },
    customQuoteRequired: { type: Boolean, default: false },
    priority: { type: String, enum: ["low", "medium", "high", "urgent"], default: "medium" },
    source: {
      type: String,
      enum: ["website", "builder", "contact_modal", "service_page", "whatsapp", "instagram", "linkedin", "referral", "other"],
      default: "builder",
      index: true,
    },
    status: {
      type: String,
      enum: [
        "new",
        "contacted",
        "discussion",
        "quotation_sent",
        "negotiation",
        "converted",
        "rejected",
        "closed",
      ],
      default: "new",
      index: true,
    },
    assignedTo: { type: String },
    assignedToName: { type: String },
    followUpDate: { type: Date },
    convertedAt: { type: Date },
    convertedClientId: { type: String },
    linkedProjectId: { type: String },
    archived: { type: Boolean, default: false, index: true },
    internalNotes: [
      {
        note: { type: String, required: true },
        author: { type: String, required: true },
        followUp: { type: Date },
        createdAt: { type: Date, default: Date.now },
      },
    ],
    ipAddress: { type: String },
    userAgent: { type: String },
  },
  { timestamps: true }
);

EnquirySchema.index({ createdAt: -1 });

export const Enquiry: Model<IEnquiry> =
  mongoose.models.Enquiry || mongoose.model<IEnquiry>("Enquiry", EnquirySchema);
