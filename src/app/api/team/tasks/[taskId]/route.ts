import { NextRequest, NextResponse } from "next/server";
import { Types } from "mongoose";
import { requireTeamApi } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { Task } from "@/models/Task";
import { recalculateProjectProgress, recordProjectActivity, sendPortalNotification } from "@/lib/project-progress";
import { sanitizeInput } from "@/lib/rate-limit";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ taskId: string }> }
) {
  const auth = await requireTeamApi(req);
  if ("errorResponse" in auth) return auth.errorResponse;

  const { taskId } = await context.params;
  if (!Types.ObjectId.isValid(taskId)) {
    return NextResponse.json({ success: false, error: "Invalid task ID" }, { status: 400 });
  }
  await connectToDatabase();
  const task = await Task.findById(taskId).lean();
  if (!task || !(task.assignedTo || []).includes(auth.member.id)) {
    return NextResponse.json({ success: false, error: "Forbidden or task not found" }, { status: 403 });
  }
  return NextResponse.json({ success: true, data: task });
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ taskId: string }> }
) {
  const auth = await requireTeamApi(req);
  if ("errorResponse" in auth) return auth.errorResponse;

  const { taskId } = await context.params;
  if (!Types.ObjectId.isValid(taskId)) {
    return NextResponse.json({ success: false, error: "Invalid task ID" }, { status: 400 });
  }
  await connectToDatabase();
  const task = await Task.findById(taskId);
  if (!task || !(task.assignedTo || []).includes(auth.member.id)) {
    return NextResponse.json({ success: false, error: "Forbidden or task not found" }, { status: 403 });
  }

  const body = sanitizeInput(await req.json());
  const allowedStatuses = [
    "To Do",
    "In Progress",
    "Under Review",
    "Blocked",
  ];
  if (body.status && allowedStatuses.includes(body.status)) {
    task.status = body.status;
    if (body.status === "Under Review") task.progress = Math.max(task.progress, 85);
  }
  if (typeof body.progress === "number") {
    task.progress = Math.max(0, Math.min(100, body.progress));
  }
  if (typeof body.actualHours === "number") {
    task.actualHours = body.actualHours;
  }
  if (body.blockerReason !== undefined) {
    task.blockerReason = String(body.blockerReason);
  }
  if (Array.isArray(body.checklist)) {
    task.checklist = body.checklist;
  }
  if (body.comment) {
    task.comments.push({
      authorId: auth.member.id,
      authorName: auth.member.name,
      authorRole: "team",
      message: String(body.comment),
      visibility: "internal",
      createdAt: new Date(),
    });
  }

  await task.save();
  await recalculateProjectProgress(task.projectId);
  await recordProjectActivity({
    projectId: task.projectId,
    actorId: auth.member.id,
    actorName: auth.member.name,
    actorRole: "team",
    eventType: "task_updated",
    title: `Task Updated: ${task.title}`,
    summary: `${auth.member.name} set status to ${task.status} (${task.progress}%)`,
    visibility: "internal",
  });

  if (task.status === "Under Review" || task.status === "Blocked") {
    await sendPortalNotification({
      recipientType: "admin",
      type: "task_updated",
      title: `Task ${task.status}: ${task.title}`,
      message: `${auth.member.name} on ${task.projectTitle}`,
      link: `/admin/projects/${task.projectId}`,
      entityType: "task",
      entityId: taskId,
    });
  }

  return NextResponse.json({ success: true, data: task });
}
