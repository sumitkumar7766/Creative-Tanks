import { NextRequest, NextResponse } from "next/server";
import { requireClientApi } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { assertClientProjectAccess } from "@/lib/portal-access";
import { Project } from "@/models/Project";
import { recordProjectActivity, sendPortalNotification } from "@/lib/project-progress";
import { sanitizeInput } from "@/lib/rate-limit";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ projectId: string }> }
) {
  const auth = await requireClientApi(req);
  if ("errorResponse" in auth) return auth.errorResponse;

  const { projectId } = await context.params;
  await connectToDatabase();

  const access = await assertClientProjectAccess(auth.client.id, projectId);
  if ("errorResponse" in access) return access.errorResponse;

  const body = sanitizeInput(await req.json());
  const validDecisions = [
    "Project Delivered Successfully",
    "Minor Revisions Needed",
    "Major Issue/Not Yet Complete",
  ];
  if (!validDecisions.includes(body.decision)) {
    return NextResponse.json({ success: false, error: "Invalid delivery decision" }, { status: 400 });
  }

  const project = await Project.findById(projectId);
  if (!project) return NextResponse.json({ success: false, error: "Project not found" }, { status: 404 });

  project.deliveryConfirmation = {
    decision: body.decision,
    feedback: String(body.feedback || ""),
    confirmedBy: auth.client.id,
    confirmedAt: new Date(),
  };

  if (body.decision === "Project Delivered Successfully") {
    project.agencyStatus = "Completed";
    project.status = "delivered";
    project.completionDate = new Date();
    project.calculatedProgress = 100;
    project.progressBasis = "Client confirmed final delivery";
    project.reviewEligible = true;
  } else {
    project.agencyStatus = "Revision";
  }
  await project.save();

  await recordProjectActivity({
    projectId,
    actorId: auth.client.id,
    actorName: auth.client.name,
    actorRole: "client",
    eventType: "delivery_confirmation",
    title: `Delivery Decision: ${body.decision}`,
    summary: body.feedback || body.decision,
    visibility: "client_visible",
  });

  await sendPortalNotification({
    recipientType: "admin",
    type: "project_delivered",
    title: `Delivery Confirmation: ${project.title}`,
    message: `${auth.client.name} selected "${body.decision}"`,
    link: `/admin/projects/${projectId}`,
    entityType: "project",
    entityId: projectId,
  });

  return NextResponse.json({ success: true, data: project });
}
