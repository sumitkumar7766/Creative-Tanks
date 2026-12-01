import { NextRequest } from "next/server";
import { Project } from "@/models/Project";
import { projectSchema } from "@/lib/validations/admin";
import {
  handleAdminGetById,
  handleAdminUpdateById,
  handleAdminDeleteById,
} from "@/lib/admin-crud";

const opts = {
  model: Project,
  entityType: "project",
  partialSchema: projectSchema.partial(),
};

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  return handleAdminGetById(req, id, opts);
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  return handleAdminUpdateById(req, id, opts, "edit");
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  return handleAdminDeleteById(req, id, opts, "delete");
}
