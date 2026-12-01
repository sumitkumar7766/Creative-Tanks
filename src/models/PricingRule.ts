import mongoose, { Schema, Document, Model } from "mongoose";

export interface IPricingRule extends Document {
  featureKey: string;
  name: string;
  description: string;
  ruleType:
    | "feature"
    | "integration"
    | "page"
    | "revision"
    | "urgent_delivery"
    | "custom_ui"
    | "maintenance"
    | "discount"
    | "tax"
    | "min_price"
    | "custom_threshold";
  chargeType: "fixed" | "percentage" | "multiplier";
  serviceCategory: string;
  basePrice: number;
  deliveryDaysAdd: number;
  isPopular: boolean;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const PricingRuleSchema = new Schema<IPricingRule>(
  {
    featureKey: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true },
    description: { type: String, default: "" },
    ruleType: {
      type: String,
      enum: [
        "feature",
        "integration",
        "page",
        "revision",
        "urgent_delivery",
        "custom_ui",
        "maintenance",
        "discount",
        "tax",
        "min_price",
        "custom_threshold",
      ],
      default: "feature",
      index: true,
    },
    chargeType: {
      type: String,
      enum: ["fixed", "percentage", "multiplier"],
      default: "fixed",
    },
    serviceCategory: { type: String, default: "all", index: true },
    basePrice: { type: Number, required: true, default: 0 },
    deliveryDaysAdd: { type: Number, default: 0 },
    isPopular: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true, index: true },
  },
  { timestamps: true }
);

export const PricingRule: Model<IPricingRule> =
  mongoose.models.PricingRule || mongoose.model<IPricingRule>("PricingRule", PricingRuleSchema);
