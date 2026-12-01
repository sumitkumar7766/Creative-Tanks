import { connectToDatabase, isDbConnected } from "./mongodb";
import { Package } from "../models/Package";
import { PricingRule } from "../models/PricingRule";

export interface PricingEstimateInput {
  serviceCategory: string;
  selectedPackage?: string;
  selectedFeatures?: string[];
  integrations?: string[];
  timeline?: string;
  additionalPages?: number;
  additionalRevisions?: number;
}

export interface PricingEstimateResult {
  basePrice: number;
  featuresTotal: number;
  integrationsTotal: number;
  extrasTotal: number;
  timelineMultiplier: number;
  subtotal: number;
  discount: number;
  tax: number;
  estimatedPrice: number;
  estimatedDays: number;
  currency: string;
  isCustomQuote: boolean;
}

export const BASE_PACKAGE_PRICES: Record<string, Record<string, number>> = {
  website: {
    starter: 1399,
    professional: 4999,
    business: 9999,
    enterprise: 24999,
  },
  mobile: {
    starter: 9999,
    professional: 19999,
    business: 39999,
    enterprise: 69999,
  },
  ai: {
    starter: 14999,
    professional: 29999,
    business: 54999,
    enterprise: 99999,
  },
  saas: {
    starter: 19999,
    professional: 39999,
    business: 79999,
    enterprise: 149999,
  },
  ecommerce: {
    starter: 4999,
    professional: 12999,
    business: 24999,
    enterprise: 49999,
  },
  custom: {
    starter: 7999,
    professional: 18999,
    business: 38999,
    enterprise: 79999,
  },
};

export const FEATURE_CHARGES: Record<string, { price: number; days: number }> = {
  "admin-panel": { price: 2499, days: 3 },
  "user-auth": { price: 1499, days: 2 },
  "payment-gateway": { price: 1999, days: 2 },
  "whatsapp-integration": { price: 499, days: 1 },
  "seo-optimization": { price: 999, days: 2 },
  "analytics-dashboard": { price: 1499, days: 2 },
  "ai-chatbot": { price: 3499, days: 4 },
  "database-integration": { price: 1999, days: 2 },
  "push-notifications": { price: 999, days: 1 },
  "dark-mode-3d": { price: 1299, days: 2 },
  multilingual: { price: 1499, days: 2 },
  "cloud-storage": { price: 999, days: 1 },
};

export const INTEGRATION_CHARGES: Record<string, { price: number; days: number }> = {
  razorpay: { price: 999, days: 1 },
  stripe: { price: 1299, days: 1 },
  whatsapp_api: { price: 799, days: 1 },
  google_maps: { price: 499, days: 1 },
  openai: { price: 2999, days: 3 },
  cloudinary: { price: 499, days: 1 },
  smtp_email: { price: 499, days: 1 },
};

export function calculateProjectEstimate(
  input: PricingEstimateInput,
  overrides?: {
    packagePrices?: Record<string, number>;
    rulesMap?: Record<string, { basePrice: number; deliveryDaysAdd: number; ruleType: string; chargeType: string }>;
  }
): PricingEstimateResult {
  const serviceKey = (input.serviceCategory || "website").toLowerCase();
  const pkgKey = (input.selectedPackage || "starter").toLowerCase();

  const serviceTable = BASE_PACKAGE_PRICES[serviceKey] || BASE_PACKAGE_PRICES.website;
  let basePrice = serviceTable[pkgKey] ?? serviceTable.starter ?? 1399;

  // Apply live package price from DB when estimating website packages
  if (overrides?.packagePrices && serviceKey === "website" && overrides.packagePrices[pkgKey] !== undefined) {
    basePrice = overrides.packagePrices[pkgKey];
  }

  let baseDays =
    pkgKey === "starter" ? 3 : pkgKey === "professional" ? 7 : pkgKey === "business" ? 14 : 25;

  let featuresTotal = 0;
  let additionalDays = 0;
  if (input.selectedFeatures && Array.isArray(input.selectedFeatures)) {
    for (const f of input.selectedFeatures) {
      const dbRule = overrides?.rulesMap?.[f];
      if (dbRule) {
        featuresTotal += dbRule.basePrice;
        additionalDays += dbRule.deliveryDaysAdd || 0;
      } else if (FEATURE_CHARGES[f]) {
        featuresTotal += FEATURE_CHARGES[f].price;
        additionalDays += FEATURE_CHARGES[f].days;
      }
    }
  }

  let integrationsTotal = 0;
  if (input.integrations && Array.isArray(input.integrations)) {
    for (const i of input.integrations) {
      const dbRule = overrides?.rulesMap?.[i];
      if (dbRule) {
        integrationsTotal += dbRule.basePrice;
        additionalDays += dbRule.deliveryDaysAdd || 0;
      } else if (INTEGRATION_CHARGES[i]) {
        integrationsTotal += INTEGRATION_CHARGES[i].price;
        additionalDays += INTEGRATION_CHARGES[i].days;
      }
    }
  }

  // Optional extra pages / revisions from pricing rules
  let extrasTotal = 0;
  const pageRule = overrides?.rulesMap?.["extra-page"];
  if (input.additionalPages && input.additionalPages > 0) {
    extrasTotal += input.additionalPages * (pageRule?.basePrice ?? 499);
  }
  const revRule = overrides?.rulesMap?.["extra-revision"];
  if (input.additionalRevisions && input.additionalRevisions > 0) {
    extrasTotal += input.additionalRevisions * (revRule?.basePrice ?? 399);
  }

  let timelineMultiplier = 1.0;
  const urgentRule = overrides?.rulesMap?.["urgent-delivery-multiplier"];
  if (input.timeline === "urgent") {
    timelineMultiplier = urgentRule ? urgentRule.basePrice : 1.25;
    additionalDays = Math.max(2, Math.floor(additionalDays * 0.5));
  } else if (input.timeline === "flexible") {
    timelineMultiplier = 0.95;
  }

  const rawSubtotal = (basePrice + featuresTotal + integrationsTotal + extrasTotal) * timelineMultiplier;

  let discount = 0;
  const discountRule = overrides?.rulesMap?.["promo-discount-percent"];
  if (discountRule && discountRule.basePrice > 0) {
    discount = Math.round(rawSubtotal * (discountRule.basePrice / 100));
  } else if (pkgKey === "business" || pkgKey === "professional") {
    discount = Math.round(rawSubtotal * 0.05);
  }

  const taxRule = overrides?.rulesMap?.["tax-percent"];
  const tax = taxRule && taxRule.basePrice > 0 ? Math.round((rawSubtotal - discount) * (taxRule.basePrice / 100)) : 0;

  const minFloorRule = overrides?.rulesMap?.["minimum-project-price"];
  const minFloor = minFloorRule ? minFloorRule.basePrice : 1399;

  const estimatedPrice = Math.max(minFloor, Math.round(rawSubtotal - discount + tax));
  const estimatedDays = Math.max(2, baseDays + additionalDays);

  return {
    basePrice,
    featuresTotal,
    integrationsTotal,
    extrasTotal,
    timelineMultiplier,
    subtotal: Math.round(rawSubtotal),
    discount,
    tax,
    estimatedPrice,
    estimatedDays,
    currency: "INR",
    isCustomQuote: pkgKey === "enterprise",
  };
}

/**
 * Fetches live Packages and PricingRules from MongoDB and computes authoritative server price.
 */
export async function calculateDynamicProjectEstimate(
  input: PricingEstimateInput
): Promise<PricingEstimateResult> {
  try {
    const db = await connectToDatabase();
    if (db && isDbConnected()) {
      const [packages, rules] = await Promise.all([
        Package.find({ isActive: true }).lean(),
        PricingRule.find({ isActive: true }).lean(),
      ]);

      const packagePrices: Record<string, number> = {};
      for (const pkg of packages) {
        if (pkg.packageType) {
          packagePrices[pkg.packageType.toLowerCase()] = pkg.price;
        }
        packagePrices[pkg.slug.toLowerCase()] = pkg.price;
      }

      const rulesMap: Record<
        string,
        { basePrice: number; deliveryDaysAdd: number; ruleType: string; chargeType: string }
      > = {};
      for (const r of rules) {
        rulesMap[r.featureKey] = {
          basePrice: r.basePrice,
          deliveryDaysAdd: r.deliveryDaysAdd || 0,
          ruleType: r.ruleType,
          chargeType: r.chargeType,
        };
      }

      return calculateProjectEstimate(input, { packagePrices, rulesMap });
    }
  } catch (err) {
    console.warn("Dynamic pricing read failed, falling back to static rules:", err);
  }

  return calculateProjectEstimate(input);
}
