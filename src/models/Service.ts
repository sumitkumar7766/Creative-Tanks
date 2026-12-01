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
  priceDisplayLabel?: string;
  deliveryTimeline: string;
  relatedProjects: string[];
  relatedPackages: string[];
  faqs: { question: string; answer: string }[];
  seoTitle?: string;
  metaDescription?: string;
  featured: boolean;
  isPublished: boolean;
  viewsCount: number;
  order: number;
  createdAt: Date;
  updatedAt: Date;
}

const ServiceSchema = new Schema<IService>(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    icon: { type: String, required: true, default: "Code" },
    category: { type: String, required: true, default: "Development", index: true },
    shortDescription: { type: String, required: true },
    fullDescription: { type: String, required: true },
    bannerImage: { type: String },
    keyBenefits: [{ type: String }],
    features: [{ type: String }],
    technologies: [{ type: String }],
    useCases: [{ type: String }],
    startingPrice: { type: Number, required: true, default: 1399 },
    priceDisplayLabel: { type: String },
    deliveryTimeline: { type: String, required: true, default: "3-5 Days" },
    relatedProjects: [{ type: String }],
    relatedPackages: [{ type: String }],
    faqs: [{ question: { type: String }, answer: { type: String } }],
    seoTitle: { type: String },
    metaDescription: { type: String },
    featured: { type: Boolean, default: false, index: true },
    isPublished: { type: Boolean, default: true, index: true },
    viewsCount: { type: Number, default: 0 },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export const Service: Model<IService> =
  mongoose.models.Service || mongoose.model<IService>("Service", ServiceSchema);
