import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { ChangeRequest } from "@/models/ChangeRequest";
import { Project } from "@/models/Project";
import { sendPortalNotification, recordProjectActivity } from "@/lib/project-progress";
import { sanitizeInput } from "@/lib/rate-limit";

export async function PATCH(req: NextRequest) {
  const auth = await requireAdminApi(req, "edit");
  if ("errorResponse" in auth) return auth.errorResponse;

  try {
    await connectToDatabase();
    const body = sanitizeInput(await req.json());
    const cr = await ChangeRequest.findById(body.id);
    if (!cr) return NextResponse.json({ success: false, error: "Change request not found" }, { status: 404 });

    if (body.status) cr.status = body.status;
    if (typeof body.estimatedAdditionalCost === "number") {
      cr.estimatedAdditionalCost = body.estimatedAdditionalCost;
    }
    if (typeof body.estimatedAdditionalDays === "number") {
      cr.estimatedAdditionalDays = body.estimatedAdditionalDays;
    }
    if (body.adminDecision !== undefined) cr.adminDecision = body.adminDecision;
    await cr.save();

    const project = await Project.findById(cr.projectId).select("title clientId").lean();
    await recordProjectActivity({
      projectId: cr.projectId,
      actorId: auth.user.id,
      actorName: auth.user.name,
      actorRole: auth.user.role,
      eventType: "change_request_updated",
      title: `Change Request: ${cr.title}`,
      summary: `Status: ${cr.status}${cr.estimatedAdditionalCost ? ` • Est. +₹${cr.estimatedAdditionalCost}` : ""}`,
      visibility: "client_visible",
    });

    if (project?.clientId) {
      await sendPortalNotification({
        recipientType: "client",
        recipientId: project.clientId,
        type: "project_update",
        title: `Change Request ${cr.status}: ${cr.title}`,
        message: `Project: ${project.title}`,
        link: `/client/projects/${cr.projectId}/feedback`,
        entityType: "change_request",
        entityId: cr._id.toString(),
      });
    }

    return NextResponse.json({ success: true, data: cr });
  } catch {
    return NextResponse.json({ success: false, error: "Failed to update change request" }, { status: 500 });
  }
}
