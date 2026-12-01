import { NextRequest, NextResponse } from "next/server";
import { requireClientApi } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { assertClientProjectAccess } from "@/lib/portal-access";
import { Milestone } from "@/models/Milestone";
import { recalculateProjectProgress, recordProjectActivity, sendPortalNotification } from "@/lib/project-progress";
import { sanitizeInput } from "@/lib/rate-limit";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ projectId: string; milestoneId: string }> }
) {
  const auth = await requireClientApi(req);
  if ("errorResponse" in auth) return auth.errorResponse;

  const { projectId, milestoneId } = await context.params;
  await connectToDatabase();

  const access = await assertClientProjectAccess(auth.client.id, projectId);
  if ("errorResponse" in access) return access.errorResponse;

  const milestone = await Milestone.findOne({ _id: milestoneId, projectId, clientVisible: true });
  if (!milestone) {
    return NextResponse.json({ success: false, error: "Milestone not found" }, { status: 404 });
  }

  const body = sanitizeInput(await req.json());
  const decision = body.decision as "approved" | "rejected" | "revision_requested";
  if (!["approved", "rejected", "revision_requested"].includes(decision)) {
    return NextResponse.json({ success: false, error: "Invalid approval decision" }, { status: 400 });
  }

  milestone.approvalDecision = {
    decision,
    comment: String(body.comment || ""),
    decidedBy: auth.client.id,
    decidedByName: auth.client.name,
    decidedAt: new Date(),
  };
  milestone.status = decision === "approved" ? "Approved" : "In Progress";
  if (decision === "approved") milestone.completionDate = new Date();
  await milestone.save();

  await recalculateProjectProgress(projectId);
  await recordProjectActivity({
    projectId,
    actorId: auth.client.id,
    actorName: auth.client.name,
    actorRole: "client",
    eventType: "client_milestone_decision",
    title: `Milestone ${decision}: ${milestone.name}`,
    summary: body.comment || `Client marked milestone as ${decision}`,
    visibility: "client_visible",
  });

  await sendPortalNotification({
    recipientType: "admin",
    type: "milestone_update",
    title: `Client ${decision} Milestone: ${milestone.name}`,
    message: `${auth.client.name} on ${access.project.title}`,
    link: `/admin/projects/${projectId}`,
    entityType: "milestone",
    entityId: milestoneId,
  });

  return NextResponse.json({ success: true, data: milestone });
}
