import { NextRequest, NextResponse } from "next/server";
import { requireTeamApi } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { assertTeamProjectAccess, sanitizeProjectForTeam } from "@/lib/portal-access";
import { Milestone } from "@/models/Milestone";
import { Task } from "@/models/Task";
import { DailyProgressReport } from "@/models/DailyProgressReport";
import { ProjectFile } from "@/models/ProjectFile";
import { ProjectActivity } from "@/models/ProjectActivity";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ projectId: string }> }
) {
  const auth = await requireTeamApi(req);
  if ("errorResponse" in auth) return auth.errorResponse;

  const { projectId } = await context.params;
  await connectToDatabase();

  const access = await assertTeamProjectAccess(auth.member.id, projectId);
  if ("errorResponse" in access) return access.errorResponse;

  const [milestones, tasks, reports, files, activities] = await Promise.all([
    Milestone.find({ projectId }).sort({ sequence: 1 }).lean(),
    Task.find({ projectId }).sort({ dueDate: 1 }).lean(),
    DailyProgressReport.find({ projectId }).sort({ date: -1 }).lean(),
    ProjectFile.find({ projectId, visibility: { $ne: "admin_only" } }).sort({ createdAt: -1 }).lean(),
    ProjectActivity.find({ projectId, visibility: { $ne: "admin_only" } }).sort({ createdAt: -1 }).limit(50).lean(),
  ]);

  return NextResponse.json({
    success: true,
    data: {
      project: sanitizeProjectForTeam(access.project),
      milestones,
      tasks,
      reports,
      files,
      activities,
    },
  });
}
