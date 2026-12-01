import { NextRequest, NextResponse } from "next/server";
import { requireTeamApi } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { Project } from "@/models/Project";
import { sanitizeProjectForTeam } from "@/lib/portal-access";

export async function GET(req: NextRequest) {
  const auth = await requireTeamApi(req);
  if ("errorResponse" in auth) return auth.errorResponse;

  await connectToDatabase();
  const projects = await Project.find({
    $or: [{ projectManagerId: auth.member.id }, { "teamAssignments.memberId": auth.member.id }],
  })
    .sort({ updatedAt: -1 })
    .lean();

  return NextResponse.json({
    success: true,
    data: projects.map(sanitizeProjectForTeam),
  });
}
