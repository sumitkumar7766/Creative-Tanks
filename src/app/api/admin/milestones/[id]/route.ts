import { NextRequest, NextResponse } from "next/server";
import { Types } from "mongoose";
import { requireAdminApi } from "@/lib/auth";
import { connectToDatabase, isDbConnected } from "@/lib/mongodb";
import { Milestone } from "@/models/Milestone";
import { Project } from "@/models/Project";
import { recalculateProjectProgress, recordProjectActivity, sendPortalNotification } from "@/lib/project-progress";
import { sanitizeInput } from "@/lib/rate-limit";

export async function PATCH(req: NextRequest, context: { params: Promise<{ id: string }> }) {
  const auth = await requireAdminApi(req, "edit");
  if ("errorResponse" in auth) return auth.errorResponse;

  const { id } = await context.params;
  if (!Types.ObjectId.isValid(id)) {
    return NextResponse.json({ success: false, error: "Invalid ID" }, { status: 400 });
  }

  try {
    const db = await connectToDatabase();
    if (!db || !isDbConnected()) {
      return NextResponse.json({ success: false, error: "Database unavailable" }, { status: 503 });
    }

    const body = sanitizeInput(await req.json());
    const milestone = await Milestone.findById(id);
    if (!milestone) {
      return NextResponse.json({ success: false, error: "Milestone not found" }, { status: 404 });
    }

    if (body.name) milestone.name = body.name;
    if (body.description !== undefined) milestone.description = body.description;
    if (typeof body.sequence === "number") milestone.sequence = body.sequence;
    if (typeof body.weight === "number") milestone.weight = body.weight;
    if (body.dueDate !== undefined) milestone.dueDate = body.dueDate ? new Date(body.dueDate) : undefined;
    if (body.status) {
      milestone.status = body.status;
      if (body.status === "Completed" || body.status === "Approved") {
        milestone.completionDate = new Date();
      }
    }
    if (typeof body.requiresClientApproval === "boolean") {
      milestone.requiresClientApproval = body.requiresClientApproval;
    }
    if (typeof body.clientVisible === "boolean") milestone.clientVisible = body.clientVisible;
    if (body.notes !== undefined) milestone.notes = body.notes;

    await milestone.save();
    await recalculateProjectProgress(milestone.projectId);

    const project = await Project.findById(milestone.projectId).select("title clientId").lean();
    if (milestone.clientVisible) {
      await recordProjectActivity({
        projectId: milestone.projectId,
        actorId: auth.user.id,
        actorName: auth.user.name,
        actorRole: auth.user.role,
        eventType: "milestone_updated",
        title: `Milestone: ${milestone.name}`,
        summary: `Status updated to "${milestone.status}"`,
        visibility: "client_visible",
      });
      if (
        project?.clientId &&
        ["Completed", "Awaiting Client Approval"].includes(milestone.status)
      ) {
        await sendPortalNotification({
          recipientType: "client",
          recipientId: project.clientId,
          type:
            milestone.status === "Awaiting Client Approval"
              ? "approval_requested"
              : "milestone_update",
          title:
            milestone.status === "Awaiting Client Approval"
              ? `Approval Requested: ${milestone.name}`
              : `Milestone Completed: ${milestone.name}`,
          message: `Project: ${project.title}`,
          link: `/client/projects/${milestone.projectId}/milestones`,
          entityType: "milestone",
          entityId: milestone._id.toString(),
        });
      }
    }

    return NextResponse.json({ success: true, data: milestone });
  } catch {
    return NextResponse.json({ success: false, error: "Failed to update milestone" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, context: { params: Promise<{ id: string }> }) {
  const auth = await requireAdminApi(req, "delete");
  if ("errorResponse" in auth) return auth.errorResponse;

  const { id } = await context.params;
  if (!Types.ObjectId.isValid(id)) {
    return NextResponse.json({ success: false, error: "Invalid ID" }, { status: 400 });
  }

  try {
    const db = await connectToDatabase();
    if (!db || !isDbConnected()) {
      return NextResponse.json({ success: false, error: "Database unavailable" }, { status: 503 });
    }
    const deleted = await Milestone.findByIdAndDelete(id);
    if (!deleted) {
      return NextResponse.json({ success: false, error: "Milestone not found" }, { status: 404 });
    }
    await recalculateProjectProgress(deleted.projectId);
    return NextResponse.json({ success: true, message: "Milestone deleted" });
  } catch {
    return NextResponse.json({ success: false, error: "Failed to delete milestone" }, { status: 500 });
  }
}
