import mongoose, { Schema, Document, Model } from "mongoose";

export interface IEnquiryNote {
  note: string;
  author: string;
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
  selectedFeatures: string[];
  integrations: string[];
  budget: string;
  timeline: string;
  estimatedPrice: number;
  source: "builder" | "contact_modal" | "service_page" | "whatsapp_ref";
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
  followUpDate?: Date;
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
    selectedFeatures: [{ type: String }],
    integrations: [{ type: String }],
    budget: { type: String, required: true },
    timeline: { type: String, required: true },
    estimatedPrice: { type: Number, required: true, default: 0 },
    source: {
      type: String,
      enum: ["builder", "contact_modal", "service_page", "whatsapp_ref"],
      default: "builder",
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
    followUpDate: { type: Date },
    internalNotes: [
      {
        note: { type: String, required: true },
        author: { type: String, required: true },
        createdAt: { type: Date, default: Date.now },
      },
    ],
    ipAddress: { type: String },
    userAgent: { type: String },
  },
  { timestamps: true }
);

export const Enquiry: Model<IEnquiry> =
  mongoose.models.Enquiry || mongoose.model<IEnquiry>("Enquiry", EnquirySchema);
