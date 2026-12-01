import { NextRequest, NextResponse } from "next/server";
import { requireClientApi } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { assertClientProjectAccess } from "@/lib/portal-access";
import { ClientFeedback } from "@/models/ClientFeedback";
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
  if (!body.message) {
    return NextResponse.json({ success: false, error: "Feedback message is required" }, { status: 400 });
  }

  const created = await ClientFeedback.create({
    projectId,
    clientId: auth.client.id,
    clientName: auth.client.name,
    feedbackType: body.feedbackType || "General feedback",
    message: String(body.message).trim(),
    relatedMilestoneId: body.relatedMilestoneId || undefined,
    relatedMilestoneName: body.relatedMilestoneName || undefined,
    attachments: Array.isArray(body.attachments) ? body.attachments : [],
  });

  await recordProjectActivity({
    projectId,
    actorId: auth.client.id,
    actorName: auth.client.name,
    actorRole: "client",
    eventType: "client_feedback_submitted",
    title: `${created.feedbackType}`,
    summary: created.message,
    visibility: "client_visible",
  });

  await sendPortalNotification({
    recipientType: "admin",
    type: "feedback_received",
    title: `Client Feedback: ${access.project.title}`,
    message: `${auth.client.name} submitted ${created.feedbackType}`,
    link: `/admin/projects/${projectId}`,
    entityType: "feedback",
    entityId: created._id.toString(),
  });

  return NextResponse.json({ success: true, data: created }, { status: 201 });
}
