import mongoose, { Schema, Document, Model } from "mongoose";

export interface IComparisonFeature extends Document {
  name: string;
  description?: string;
  type: "boolean" | "text" | "addon";
  starterValue: string; // "included" | "not_included" | "optional" | custom text
  professionalValue: string;
  businessValue: string;
  enterpriseValue: string;
  order: number;
  isVisible: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const ComparisonFeatureSchema = new Schema<IComparisonFeature>(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    type: { type: String, enum: ["boolean", "text", "addon"], default: "boolean" },
    starterValue: { type: String, default: "not_included" },
    professionalValue: { type: String, default: "included" },
    businessValue: { type: String, default: "included" },
    enterpriseValue: { type: String, default: "included" },
    order: { type: Number, default: 0 },
    isVisible: { type: Boolean, default: true, index: true },
  },
  { timestamps: true }
);

export const ComparisonFeature: Model<IComparisonFeature> =
  mongoose.models.ComparisonFeature ||
  mongoose.model<IComparisonFeature>("ComparisonFeature", ComparisonFeatureSchema);
