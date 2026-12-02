import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { EventDocument } from "@/models/EventDocument";
import {
  isValidObjectId,
  recordEventActivity,
  notifyEventParticipants,
} from "@/lib/event-access";
import { sanitizeInput } from "@/lib/rate-limit";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ eventId: string }> }
) {
  const auth = await requireAdminApi(req, "edit");
  if ("errorResponse" in auth) return auth.errorResponse;

  const { eventId } = await context.params;
  if (!isValidObjectId(eventId)) {
    return NextResponse.json({ success: false, error: "Invalid event ID" }, { status: 400 });
  }

  await connectToDatabase();
  const body = sanitizeInput(await req.json());

  if (!body.fileName || !body.fileUrl) {
    return NextResponse.json({ success: false, error: "File name and URL are required." }, { status: 400 });
  }

  // Versioning support when replacing an existing document
  if (body.replaceDocumentId && isValidObjectId(body.replaceDocumentId)) {
    const doc = await EventDocument.findOne({ _id: body.replaceDocumentId, eventId });
    if (!doc) {
      return NextResponse.json({ success: false, error: "Document not found" }, { status: 404 });
    }
    doc.versionHistory.push({
      version: doc.version,
      fileUrl: doc.fileUrl,
      fileName: doc.fileName,
      uploadedByName: doc.uploadedByName,
      uploadedAt: doc.updatedAt || doc.createdAt,
      note: body.versionNote || "Replaced with newer version",
    });
    doc.version += 1;
    doc.fileName = body.fileName;
    doc.fileUrl = body.fileUrl;
    doc.uploadedById = auth.user.id;
    doc.uploadedByName = auth.user.name;
    doc.uploadedByRole = "admin";
    await doc.save();

    await recordEventActivity({
      eventId,
      actorId: auth.user.id,
      actorName: auth.user.name,
      actorRole: "admin",
      activityType: "document_updated",
      message: `${auth.user.name} uploaded v${doc.version} of "${doc.fileName}".`,
    });
    return NextResponse.json({ success: true, data: doc });
  }

  const doc = await EventDocument.create({
    eventId,
    relatedTaskId: body.relatedTaskId || undefined,
    fileName: body.fileName,
    fileUrl: body.fileUrl,
    fileType: body.fileType || "file",
    description: body.description || "",
    category: body.category || "Other Documents",
    uploadedById: auth.user.id,
    uploadedByName: auth.user.name,
    uploadedByRole: "admin",
    visibility: body.visibility || "team",
    isSensitive:
      Boolean(body.isSensitive) || body.category === "Identity / Eligibility Documents",
    approvalStatus: "approved",
    approvedByName: auth.user.name,
  });

  await Promise.all([
    recordEventActivity({
      eventId,
      actorId: auth.user.id,
      actorName: auth.user.name,
      actorRole: "admin",
      activityType: "document_uploaded",
      message: `${auth.user.name} uploaded document "${doc.fileName}" (${doc.category}).`,
    }),
    ...(doc.visibility === "team"
      ? [
          notifyEventParticipants({
            eventId,
            type: "hackathon_update",
            title: `New Event Document: ${doc.fileName}`,
            message: `${auth.user.name} shared "${doc.fileName}" in ${doc.category}.`,
          }),
        ]
      : []),
  ]);

  return NextResponse.json({ success: true, data: doc }, { status: 201 });
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ eventId: string }> }
) {
  const auth = await requireAdminApi(req, "edit");
  if ("errorResponse" in auth) return auth.errorResponse;

  const { eventId } = await context.params;
  const body = sanitizeInput(await req.json());
  if (!body.documentId || !isValidObjectId(body.documentId)) {
    return NextResponse.json({ success: false, error: "Invalid documentId" }, { status: 400 });
  }

  await connectToDatabase();
  const doc = await EventDocument.findOne({ _id: body.documentId, eventId });
  if (!doc) {
    return NextResponse.json({ success: false, error: "Document not found" }, { status: 404 });
  }

  if (body.approvalStatus) {
    doc.approvalStatus = body.approvalStatus;
    if (body.approvalStatus === "approved") doc.approvedByName = auth.user.name;
  }
  if (body.visibility) doc.visibility = body.visibility;
  if (typeof body.isSensitive === "boolean") doc.isSensitive = body.isSensitive;
  await doc.save();

  await recordEventActivity({
    eventId,
    actorId: auth.user.id,
    actorName: auth.user.name,
    actorRole: "admin",
    activityType: "document_moderated",
    message: `${auth.user.name} updated "${doc.fileName}" (${doc.approvalStatus} · ${doc.visibility}).`,
  });

  return NextResponse.json({ success: true, data: doc });
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ eventId: string }> }
) {
  const auth = await requireAdminApi(req, "delete");
  if ("errorResponse" in auth) return auth.errorResponse;

  const { eventId } = await context.params;
  const { searchParams } = new URL(req.url);
  const documentId = searchParams.get("documentId") || "";
  if (!isValidObjectId(documentId)) {
    return NextResponse.json({ success: false, error: "Invalid documentId" }, { status: 400 });
  }

  await connectToDatabase();
  const doc = await EventDocument.findOneAndDelete({ _id: documentId, eventId });
  if (!doc) {
    return NextResponse.json({ success: false, error: "Document not found" }, { status: 404 });
  }

  await recordEventActivity({
    eventId,
    actorId: auth.user.id,
    actorName: auth.user.name,
    actorRole: "admin",
    activityType: "document_deleted",
    message: `${auth.user.name} deleted document "${doc.fileName}".`,
  });

  return NextResponse.json({ success: true });
}
