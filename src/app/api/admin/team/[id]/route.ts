import { NextRequest } from "next/server";
import { TeamMember } from "@/models/TeamMember";
import { teamMemberSchema } from "@/lib/validations/admin";
import { handleAdminUpdateById, handleAdminDeleteById } from "@/lib/admin-crud";

const opts = {
  model: TeamMember,
  entityType: "team_member",
  partialSchema: teamMemberSchema.partial(),
};

export async function PATCH(req: NextRequest, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  return handleAdminUpdateById(req, id, opts, "edit");
}

export async function DELETE(req: NextRequest, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  return handleAdminDeleteById(req, id, opts, "delete");
}
