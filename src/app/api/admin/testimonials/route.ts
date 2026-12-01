import { NextRequest } from "next/server";
import { Testimonial } from "@/models/Testimonial";
import { testimonialSchema } from "@/lib/validations/admin";
import { handleAdminList, handleAdminCreate } from "@/lib/admin-crud";

const opts = {
  model: Testimonial,
  entityType: "testimonial",
  searchFields: ["clientName", "organization", "testimonial", "projectReference"],
  defaultSort: { order: 1 as const, createdAt: -1 as const },
  schema: testimonialSchema,
};

export async function GET(req: NextRequest) {
  return handleAdminList(req, opts);
}

export async function POST(req: NextRequest) {
  return handleAdminCreate(req, opts, "create");
}
