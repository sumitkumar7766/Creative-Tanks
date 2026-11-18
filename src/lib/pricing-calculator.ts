export interface PricingEstimateInput {
  serviceCategory: string; // 'website' | 'mobile' | 'ai' | 'saas' | 'ecommerce' | 'custom'
  selectedPackage?: string; // 'starter' | 'professional' | 'business' | 'enterprise'
  selectedFeatures?: string[];
  integrations?: string[];
  timeline?: string; // 'urgent' | '1-2-weeks' | '1-month' | 'flexible'
}

export interface PricingEstimateResult {
  basePrice: number;
  featuresTotal: number;
  integrationsTotal: number;
  timelineMultiplier: number;
  subtotal: number;
  discount: number;
  estimatedPrice: number;
  estimatedDays: number;
  currency: string;
  isCustomQuote: boolean;
}

// Base package rates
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

// Feature add-on charges (INR)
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
  "multilingual": { price: 1499, days: 2 },
  "cloud-storage": { price: 999, days: 1 },
};

// Integration charges (INR)
export const INTEGRATION_CHARGES: Record<string, { price: number; days: number }> = {
  razorpay: { price: 999, days: 1 },
  stripe: { price: 1299, days: 1 },
  whatsapp_api: { price: 799, days: 1 },
  google_maps: { price: 499, days: 1 },
  openai: { price: 2999, days: 3 },
  cloudinary: { price: 499, days: 1 },
  smtp_email: { price: 499, days: 1 },
};

export function calculateProjectEstimate(input: PricingEstimateInput): PricingEstimateResult {
  const serviceKey = (input.serviceCategory || "website").toLowerCase();
  const pkgKey = (input.selectedPackage || "starter").toLowerCase();

  const serviceTable = BASE_PACKAGE_PRICES[serviceKey] || BASE_PACKAGE_PRICES.website;
  const basePrice = serviceTable[pkgKey] ?? serviceTable.starter ?? 1399;

  let baseDays = pkgKey === "starter" ? 3 : pkgKey === "professional" ? 7 : pkgKey === "business" ? 14 : 25;

  let featuresTotal = 0;
  let additionalDays = 0;
  if (input.selectedFeatures && Array.isArray(input.selectedFeatures)) {
    for (const f of input.selectedFeatures) {
      if (FEATURE_CHARGES[f]) {
        featuresTotal += FEATURE_CHARGES[f].price;
        additionalDays += FEATURE_CHARGES[f].days;
      }
    }
  }

  let integrationsTotal = 0;
  if (input.integrations && Array.isArray(input.integrations)) {
    for (const i of input.integrations) {
      if (INTEGRATION_CHARGES[i]) {
        integrationsTotal += INTEGRATION_CHARGES[i].price;
        additionalDays += INTEGRATION_CHARGES[i].days;
      }
    }
  }

  let timelineMultiplier = 1.0;
  if (input.timeline === "urgent") {
    timelineMultiplier = 1.25; // 25% rush charge
    additionalDays = Math.max(2, Math.floor(additionalDays * 0.5));
  } else if (input.timeline === "flexible") {
    timelineMultiplier = 0.95; // 5% discount for flexible delivery
  }

  const rawSubtotal = (basePrice + featuresTotal + integrationsTotal) * timelineMultiplier;
  
  // Package promotional discount
  let discount = 0;
  if (pkgKey === "business" || pkgKey === "professional") {
    discount = Math.round(rawSubtotal * 0.05); // 5% promotional discount
  }

  const estimatedPrice = Math.max(1399, Math.round(rawSubtotal - discount));
  const estimatedDays = Math.max(2, baseDays + additionalDays);

  return {
    basePrice,
    featuresTotal,
    integrationsTotal,
    timelineMultiplier,
    subtotal: Math.round(rawSubtotal),
    discount,
    estimatedPrice,
    estimatedDays,
    currency: "INR",
    isCustomQuote: pkgKey === "enterprise",
  };
}
