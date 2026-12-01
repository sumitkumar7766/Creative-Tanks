import { NextRequest } from "next/server";
import { TeamMember } from "@/models/TeamMember";
import { teamMemberSchema } from "@/lib/validations/admin";
import { handleAdminList, handleAdminCreate } from "@/lib/admin-crud";

const opts = {
  model: TeamMember,
  entityType: "team_member",
  searchFields: ["name", "designation", "bio", "skills"],
  defaultSort: { order: 1 as const, createdAt: -1 as const },
  schema: teamMemberSchema,
};

export async function GET(req: NextRequest) {
  return handleAdminList(req, opts);
}

export async function POST(req: NextRequest) {
  return handleAdminCreate(req, opts, "create");
}
