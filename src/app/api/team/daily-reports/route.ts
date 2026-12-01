import { NextRequest, NextResponse } from "next/server";
import { requireTeamApi } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { assertTeamProjectAccess } from "@/lib/portal-access";
import { DailyProgressReport } from "@/models/DailyProgressReport";
import { recordProjectActivity, sendPortalNotification } from "@/lib/project-progress";
import { sanitizeInput } from "@/lib/rate-limit";

export async function POST(req: NextRequest) {
  const auth = await requireTeamApi(req);
  if ("errorResponse" in auth) return auth.errorResponse;

  await connectToDatabase();
  const body = sanitizeInput(await req.json());
  if (!body.projectId || !body.workedOn) {
    return NextResponse.json({ success: false, error: "projectId and workedOn required" }, { status: 400 });
  }

  const access = await assertTeamProjectAccess(auth.member.id, body.projectId);
  if ("errorResponse" in access) return access.errorResponse;

  const created = await DailyProgressReport.create({
    projectId: body.projectId,
    projectTitle: access.project.title,
    taskId: body.taskId || undefined,
    taskTitle: body.taskTitle || undefined,
    memberId: auth.member.id,
    memberName: auth.member.name,
    date: body.date ? new Date(body.date) : new Date(),
    workedOn: String(body.workedOn).trim(),
    completedWork: String(body.completedWork || "").trim(),
    progressPercent: Number(body.progressPercent) || 0,
    hoursWorked: body.hoursWorked ? Number(body.hoursWorked) : undefined,
    blockers: body.blockers || "",
    nextSteps: body.nextSteps || "",
    visibility: "internal",
    clientVisible: false, // Only Admin approves visibility to Client
    reviewStatus: "submitted",
  });

  await recordProjectActivity({
    projectId: body.projectId,
    actorId: auth.member.id,
    actorName: auth.member.name,
    actorRole: "team",
    eventType: "daily_progress_submitted",
    title: `Daily Report by ${auth.member.name}`,
    summary: created.workedOn,
    visibility: "internal",
  });

  await sendPortalNotification({
    recipientType: "admin",
    type: "task_updated",
    title: `Daily Progress Submitted: ${access.project.title}`,
    message: `${auth.member.name} logged ${created.progressPercent}% progress`,
    link: `/admin/projects/${body.projectId}`,
    entityType: "daily_report",
    entityId: created._id.toString(),
  });

  return NextResponse.json({ success: true, data: created }, { status: 201 });
}
