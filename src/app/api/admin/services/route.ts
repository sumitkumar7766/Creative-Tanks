import { NextRequest } from "next/server";
import { Service } from "@/models/Service";
import { serviceSchema } from "@/lib/validations/admin";
import { handleAdminList, handleAdminCreate } from "@/lib/admin-crud";

const opts = {
  model: Service,
  entityType: "service",
  searchFields: ["title", "category", "shortDescription"],
  defaultSort: { order: 1 as const, createdAt: -1 as const },
  schema: serviceSchema,
};

export async function GET(req: NextRequest) {
  return handleAdminList(req, opts);
}

export async function POST(req: NextRequest) {
  return handleAdminCreate(req, opts, "create");
}
