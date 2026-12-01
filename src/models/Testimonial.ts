import mongoose, { Schema, Document, Model } from "mongoose";

export interface ITestimonial extends Document {
  clientName: string;
  designation: string;
  organization: string;
  testimonial: string;
  rating: number;
  categoryRatings?: {
    communication?: number;
    qualityOfWork?: number;
    timelyDelivery?: number;
    professionalism?: number;
    technicalExecution?: number;
    overallSatisfaction?: number;
  };
  recommendation?: "Yes" | "Maybe" | "No";
  displayPermissions?: {
    showName: boolean;
    showCompany: boolean;
    showAvatar: boolean;
    showProject: boolean;
  };
  avatar?: string;
  organizationLogo?: string;
  projectReference?: string;
  projectId?: string;
  projectSlug?: string;
  projectCategory?: string;
  industry?: string;
  serviceCategory?: string;
  clientId?: string;
  status: "pending" | "approved" | "rejected";
  visibilityStatus: "pending" | "approved" | "published" | "rejected" | "hidden";
  isApproved: boolean;
  isPublished: boolean;
  isFeatured: boolean;
  originalSubmission?: {
    testimonial: string;
    rating: number;
    submittedAt: Date;
  };
  moderationHistory: {
    action: string;
    actor: string;
    note?: string;
    createdAt: Date;
  }[];
  moderationNote?: string;
  revisionNote?: string;
  order: number;
  createdAt: Date;
  updatedAt: Date;
}

const TestimonialSchema = new Schema<ITestimonial>(
  {
    clientName: { type: String, required: true, trim: true },
    designation: { type: String, required: true },
    organization: { type: String, required: true },
    testimonial: { type: String, required: true },
    rating: { type: Number, default: 5, min: 1, max: 5 },
    categoryRatings: {
      communication: { type: Number, min: 1, max: 5 },
      qualityOfWork: { type: Number, min: 1, max: 5 },
      timelyDelivery: { type: Number, min: 1, max: 5 },
      professionalism: { type: Number, min: 1, max: 5 },
      technicalExecution: { type: Number, min: 1, max: 5 },
      overallSatisfaction: { type: Number, min: 1, max: 5 },
    },
    recommendation: { type: String, enum: ["Yes", "Maybe", "No"], default: "Yes" },
    displayPermissions: {
      showName: { type: Boolean, default: true },
      showCompany: { type: Boolean, default: true },
      showAvatar: { type: Boolean, default: true },
      showProject: { type: Boolean, default: true },
    },
    avatar: { type: String },
    organizationLogo: { type: String },
    projectReference: { type: String },
    projectId: { type: String, index: true },
    projectSlug: { type: String, index: true },
    projectCategory: { type: String, index: true },
    industry: { type: String, index: true },
    serviceCategory: { type: String, index: true },
    clientId: { type: String, index: true },
    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
      index: true,
    },
    visibilityStatus: {
      type: String,
      enum: ["pending", "approved", "published", "rejected", "hidden"],
      default: "pending",
      index: true,
    },
    isApproved: { type: Boolean, default: false, index: true },
    isPublished: { type: Boolean, default: false, index: true },
    isFeatured: { type: Boolean, default: false, index: true },
    originalSubmission: {
      testimonial: { type: String },
      rating: { type: Number },
      submittedAt: { type: Date },
    },
    moderationHistory: [
      {
        action: { type: String, required: true },
        actor: { type: String, required: true },
        note: { type: String },
        createdAt: { type: Date, default: Date.now },
      },
    ],
    moderationNote: { type: String },
    revisionNote: { type: String },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export const Testimonial: Model<ITestimonial> =
  mongoose.models.Testimonial || mongoose.model<ITestimonial>("Testimonial", TestimonialSchema);
