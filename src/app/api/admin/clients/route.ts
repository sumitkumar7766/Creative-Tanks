import { NextRequest } from "next/server";
import { Client } from "@/models/Client";
import { clientSchema } from "@/lib/validations/admin";
import { handleAdminList, handleAdminCreate } from "@/lib/admin-crud";

const opts = {
  model: Client,
  entityType: "client",
  searchFields: ["name", "company", "email", "phone"],
  defaultSort: { createdAt: -1 as const },
  schema: clientSchema,
};

export async function GET(req: NextRequest) {
  return handleAdminList(req, opts);
}

export async function POST(req: NextRequest) {
  return handleAdminCreate(req, opts, "create");
}
