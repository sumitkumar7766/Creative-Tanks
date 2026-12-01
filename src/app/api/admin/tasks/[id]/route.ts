import { NextRequest, NextResponse } from "next/server";
import { Types } from "mongoose";
import { requireAdminApi } from "@/lib/auth";
import { connectToDatabase, isDbConnected } from "@/lib/mongodb";
import { Task } from "@/models/Task";
import { TeamMember } from "@/models/TeamMember";
import { recalculateProjectProgress, recordProjectActivity, sendPortalNotification } from "@/lib/project-progress";
import { logActivity } from "@/lib/activity";
import { sanitizeInput, getClientIp } from "@/lib/rate-limit";

export async function PATCH(req: NextRequest, context: { params: Promise<{ id: string }> }) {
  const auth = await requireAdminApi(req, "edit");
  if ("errorResponse" in auth) return auth.errorResponse;

  const { id } = await context.params;
  if (!Types.ObjectId.isValid(id)) {
    return NextResponse.json({ success: false, error: "Invalid task ID" }, { status: 400 });
  }

  try {
    const db = await connectToDatabase();
    if (!db || !isDbConnected()) {
      return NextResponse.json({ success: false, error: "Database unavailable" }, { status: 503 });
    }

    const body = sanitizeInput(await req.json());
    const task = await Task.findById(id);
    if (!task) {
      return NextResponse.json({ success: false, error: "Task not found" }, { status: 404 });
    }

    if (body.title) task.title = body.title;
    if (body.description !== undefined) task.description = body.description;
    if (body.priority) task.priority = body.priority;
    if (body.status) {
      task.status = body.status;
      if (body.status === "Completed") {
        task.progress = 100;
        task.completedAt = new Date();
      }
    }
    if (typeof body.progress === "number") task.progress = body.progress;
    if (body.dueDate !== undefined) task.dueDate = body.dueDate ? new Date(body.dueDate) : undefined;
    if (typeof body.clientVisible === "boolean") {
      task.clientVisible = body.clientVisible;
      task.visibility = body.clientVisible ? "client_visible" : "internal";
    }
    if (Array.isArray(body.assignedTo)) {
      task.assignedTo = body.assignedTo;
      const members = await TeamMember.find({ _id: { $in: body.assignedTo } }).select("name").lean();
      task.assignedNames = members.map((m: any) => m.name);
    }
    if (body.internalComment) {
      task.comments.push({
        authorId: auth.user.id,
        authorName: auth.user.name,
        authorRole: auth.user.role,
        message: String(body.internalComment),
        visibility: "internal",
        createdAt: new Date(),
      });
    }

    await task.save();
    await Promise.all([
      recalculateProjectProgress(task.projectId),
      recordProjectActivity({
        projectId: task.projectId,
        actorId: auth.user.id,
        actorName: auth.user.name,
        actorRole: auth.user.role,
        eventType: "task_updated",
        title: `Task Updated: ${task.title}`,
        summary: `Status: ${task.status} (${task.progress}%)`,
        visibility: task.clientVisible ? "client_visible" : "internal",
      }),
      ...(task.assignedTo || []).map((mId) =>
        sendPortalNotification({
          recipientType: "team",
          recipientId: mId,
          type: "task_updated",
          title: `Task Updated: ${task.title}`,
          message: `Current status: ${task.status}`,
          link: `/team/tasks/${task._id}`,
          entityType: "task",
          entityId: task._id.toString(),
        })
      ),
      logActivity({
        user: auth.user,
        action: "task_updated",
        entityType: "task",
        entityId: id,
        details: `Updated task ${task.title} -> ${task.status}`,
        ip: getClientIp(req),
      }),
    ]);

    return NextResponse.json({ success: true, data: task });
  } catch (err) {
    console.error("Admin task PATCH error:", err);
    return NextResponse.json({ success: false, error: "Failed to update task" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, context: { params: Promise<{ id: string }> }) {
  const auth = await requireAdminApi(req, "delete");
  if ("errorResponse" in auth) return auth.errorResponse;

  const { id } = await context.params;
  if (!Types.ObjectId.isValid(id)) {
    return NextResponse.json({ success: false, error: "Invalid task ID" }, { status: 400 });
  }

  try {
    const db = await connectToDatabase();
    if (!db || !isDbConnected()) {
      return NextResponse.json({ success: false, error: "Database unavailable" }, { status: 503 });
    }

    const deleted = await Task.findByIdAndDelete(id);
    if (!deleted) {
      return NextResponse.json({ success: false, error: "Task not found" }, { status: 404 });
    }

    await recalculateProjectProgress(deleted.projectId);
    await logActivity({
      user: auth.user,
      action: "task_deleted",
      entityType: "task",
      entityId: id,
      details: `Deleted task ${deleted.title}`,
      ip: getClientIp(req),
    });

    return NextResponse.json({ success: true, message: "Task deleted" });
  } catch {
    return NextResponse.json({ success: false, error: "Failed to delete task" }, { status: 500 });
  }
}
