import { NextRequest } from "next/server";
import { PricingRule } from "@/models/PricingRule";
import { pricingRuleSchema } from "@/lib/validations/admin";
import { handleAdminList, handleAdminCreate } from "@/lib/admin-crud";

const opts = {
  model: PricingRule,
  entityType: "pricing_rule",
  searchFields: ["name", "featureKey", "description", "ruleType"],
  defaultSort: { ruleType: 1 as const, name: 1 as const },
  schema: pricingRuleSchema,
};

export async function GET(req: NextRequest) {
  return handleAdminList(req, opts);
}

export async function POST(req: NextRequest) {
  return handleAdminCreate(req, opts, "create");
}
