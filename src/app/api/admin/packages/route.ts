import { NextRequest } from "next/server";
import { Package } from "@/models/Package";
import { packageSchema } from "@/lib/validations/admin";
import { handleAdminList, handleAdminCreate } from "@/lib/admin-crud";

const opts = {
  model: Package,
  entityType: "package",
  searchFields: ["name", "serviceCategory", "tagline", "description"],
  defaultSort: { order: 1 as const, price: 1 as const },
  schema: packageSchema,
};

export async function GET(req: NextRequest) {
  return handleAdminList(req, opts);
}

export async function POST(req: NextRequest) {
  return handleAdminCreate(req, opts, "create");
}
