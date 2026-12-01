import { NextRequest } from "next/server";
import { Achievement } from "@/models/Achievement";
import { achievementSchema } from "@/lib/validations/admin";
import { handleAdminList, handleAdminCreate } from "@/lib/admin-crud";

const opts = {
  model: Achievement,
  entityType: "achievement",
  searchFields: ["title", "eventName", "organizer", "position", "teamLeader"],
  defaultSort: { order: 1 as const, year: -1 as const },
  schema: achievementSchema,
};

export async function GET(req: NextRequest) {
  return handleAdminList(req, opts);
}

export async function POST(req: NextRequest) {
  return handleAdminCreate(req, opts, "create");
}
