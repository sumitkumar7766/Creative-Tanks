import { NextRequest } from "next/server";
import { ComparisonFeature } from "@/models/ComparisonFeature";
import { comparisonFeatureSchema } from "@/lib/validations/admin";
import { handleAdminList, handleAdminCreate } from "@/lib/admin-crud";

const opts = {
  model: ComparisonFeature,
  entityType: "comparison_feature",
  searchFields: ["name", "description"],
  defaultSort: { order: 1 as const },
  schema: comparisonFeatureSchema,
};

export async function GET(req: NextRequest) {
  return handleAdminList(req, opts);
}

export async function POST(req: NextRequest) {
  return handleAdminCreate(req, opts, "create");
}
