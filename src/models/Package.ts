import mongoose, { Schema, Document, Model } from "mongoose";

export interface IPackage extends Document {
  name: string;
  slug: string;
  serviceCategory: string; // e.g. 'website', 'mobile', 'custom', 'all'
  tagline: string;
  description: string;
  price: number;
  discountPrice?: number;
  currency: string;
  billingType: "one-time" | "monthly" | "custom";
  features: string[];
  notIncluded?: string[];
  deliveryTime: string;
  revisionLimits: string;
  supportDuration: string;
  isFeatured: boolean;
  isVisible: boolean;
  order: number;
  createdAt: Date;
  updatedAt: Date;
}

const PackageSchema = new Schema<IPackage>(
  {
    name: { type: String, required: true },
    slug: { type: String, required: true, unique: true, index: true },
    serviceCategory: { type: String, required: true, default: "website", index: true },
    tagline: { type: String, default: "" },
    description: { type: String, required: true },
    price: { type: Number, required: true },
    discountPrice: { type: Number },
    currency: { type: String, default: "INR" },
    billingType: { type: String, enum: ["one-time", "monthly", "custom"], default: "one-time" },
    features: [{ type: String }],
    notIncluded: [{ type: String }],
    deliveryTime: { type: String, default: "3-7 Days" },
    revisionLimits: { type: String, default: "Unlimited" },
    supportDuration: { type: String, default: "30 Days" },
    isFeatured: { type: Boolean, default: false, index: true },
    isVisible: { type: Boolean, default: true, index: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export const Package: Model<IPackage> =
  mongoose.models.Package || mongoose.model<IPackage>("Package", PackageSchema);
