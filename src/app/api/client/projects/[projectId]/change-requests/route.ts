import { NextRequest, NextResponse } from "next/server";
import { requireClientApi } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { assertClientProjectAccess } from "@/lib/portal-access";
import { ChangeRequest } from "@/models/ChangeRequest";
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
  if (!body.title || !body.description) {
    return NextResponse.json({ success: false, error: "Title and description required" }, { status: 400 });
  }

  const created = await ChangeRequest.create({
    title: String(body.title).trim(),
    description: String(body.description).trim(),
    requestedBy: auth.client.id,
    requestedByName: auth.client.name,
    projectId,
    priority: body.priority || "Normal",
    status: "Submitted",
  });

  await recordProjectActivity({
    projectId,
    actorId: auth.client.id,
    actorName: auth.client.name,
    actorRole: "client",
    eventType: "change_request_submitted",
    title: `Change Request: ${created.title}`,
    summary: created.description,
    visibility: "client_visible",
  });

  await sendPortalNotification({
    recipientType: "admin",
    type: "project_update",
    title: `New Scope Change Request: ${created.title}`,
    message: `${auth.client.name} on ${access.project.title}`,
    link: `/admin/projects/${projectId}`,
    entityType: "change_request",
    entityId: created._id.toString(),
  });

  return NextResponse.json({ success: true, data: created }, { status: 201 });
}

export async function PATCH(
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
  const cr = await ChangeRequest.findOne({ _id: body.id, projectId, requestedBy: auth.client.id });
  if (!cr) return NextResponse.json({ success: false, error: "Change request not found" }, { status: 404 });

  if (body.clientApproval) {
    cr.clientApproval = body.clientApproval;
    if (body.clientApproval === "accepted") cr.status = "Approved";
    if (body.clientApproval === "rejected") cr.status = "Rejected";
  }
  await cr.save();
  return NextResponse.json({ success: true, data: cr });
}
