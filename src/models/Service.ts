import mongoose, { Schema, Document, Model } from "mongoose";

export interface IService extends Document {
  title: string;
  slug: string;
  icon: string;
  category: string;
  shortDescription: string;
  fullDescription: string;
  bannerImage?: string;
  keyBenefits: string[];
  features: string[];
  technologies: string[];
  useCases: string[];
  startingPrice: number;
  deliveryTimeline: string;
  faqs: { question: string; answer: string }[];
  isPublished: boolean;
  order: number;
  createdAt: Date;
  updatedAt: Date;
}

const ServiceSchema = new Schema<IService>(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    icon: { type: String, required: true, default: "Code" },
    category: { type: String, required: true, default: "Development" },
    shortDescription: { type: String, required: true },
    fullDescription: { type: String, required: true },
    bannerImage: { type: String },
    keyBenefits: [{ type: String }],
    features: [{ type: String }],
    technologies: [{ type: String }],
    useCases: [{ type: String }],
    startingPrice: { type: Number, required: true, default: 1399 },
    deliveryTimeline: { type: String, required: true, default: "3-5 Days" },
    faqs: [
      {
        question: { type: String },
        answer: { type: String },
      },
    ],
    isPublished: { type: Boolean, default: true, index: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export const Service: Model<IService> =
  mongoose.models.Service || mongoose.model<IService>("Service", ServiceSchema);
