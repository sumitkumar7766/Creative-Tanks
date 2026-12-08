import { NextRequest, NextResponse } from "next/server";
import { requireTeamApi } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { Event } from "@/models/Event";
import { EventDocument } from "@/models/EventDocument";
import {
  getMemberEventAccess,
  recordEventActivity,
  notifyEventParticipants,
} from "@/lib/event-access";
import { sanitizeInput } from "@/lib/rate-limit";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ eventId: string }> }
) {
  const auth = await requireTeamApi(req);
  if ("errorResponse" in auth) return auth.errorResponse;

  const { eventId } = await context.params;
  await connectToDatabase();

  const membership = await getMemberEventAccess(eventId, auth.member.id, false);
  if (!membership) {
    return NextResponse.json({ success: false, error: "Event access denied." }, { status: 403 });
  }

  const event = await Event.findById(eventId).lean();
  if (!event) {
    return NextResponse.json({ success: false, error: "Event not found." }, { status: 404 });
  }

  if (
    !membership.isTeamLeader &&
    !membership.isCoordinator &&
    (!event.permissionsConfig?.allowMemberDocUpload || !membership.permissions?.canUploadDocs)
  ) {
    return NextResponse.json(
      { success: false, error: "You do not have permission to upload documents in this event." },
      { status: 403 }
    );
  }

  const body = sanitizeInput(await req.json());
  if (!body.fileName || !body.fileUrl) {
    return NextResponse.json({ success: false, error: "File name and URL are required." }, { status: 400 });
  }

  const doc = await EventDocument.create({
    eventId,
    relatedTaskId: body.relatedTaskId || undefined,
    fileName: body.fileName,
    fileUrl: body.fileUrl,
    fileType: body.fileType || "file",
    description: body.description || "",
    category: body.category || "Other Documents",
    uploadedById: auth.member.id,
    uploadedByName: auth.member.name,
    uploadedByRole: "team",
    visibility: body.visibility === "coordinators_only" ? "coordinators_only" : "team",
    isSensitive: body.category === "Identity / Eligibility Documents",
    approvalStatus: "approved",
  });

  await Promise.all([
    recordEventActivity({
      eventId,
      actorId: auth.member.id,
      actorName: auth.member.name,
      actorRole: "team",
      activityType: "document_uploaded",
      message: `${auth.member.name} uploaded "${doc.fileName}" (${doc.category}).`,
    }),
    notifyEventParticipants({
      eventId,
      excludeMemberId: auth.member.id,
      includeAdmins: true,
      type: "hackathon_update",
      title: `New Event Document: ${doc.fileName}`,
      message: `${auth.member.name} uploaded "${doc.fileName}" in ${event.name}.`,
    }),
  ]);

  return NextResponse.json({ success: true, data: doc }, { status: 201 });
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ eventId: string }> }
) {
  const auth = await requireTeamApi(req);
  if ("errorResponse" in auth) return auth.errorResponse;

  const { eventId } = await context.params;
  await connectToDatabase();

  const membership = await getMemberEventAccess(eventId, auth.member.id, false);
  if (!membership || (!membership.isTeamLeader && !membership.isCoordinator)) {
    return NextResponse.json(
      { success: false, error: "Only Team Leaders or Coordinators can appreciate documents." },
      { status: 403 }
    );
  }

  const body = sanitizeInput(await req.json());
  if (!body.documentId || !body.appreciation?.emoji) {
    return NextResponse.json(
      { success: false, error: "documentId and appreciation emoji are required." },
      { status: 400 }
    );
  }

  const doc = await EventDocument.findOne({ _id: body.documentId, eventId });
  if (!doc) {
    return NextResponse.json({ success: false, error: "Document not found." }, { status: 404 });
  }

  const emoji = String(body.appreciation.emoji).slice(0, 12);
  const message = String(body.appreciation.message || "").trim().slice(0, 8000);
  doc.appreciations = doc.appreciations || [];
  doc.appreciations.push({
    id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    emoji,
    message,
    byId: auth.member.id,
    byName: auth.member.name,
    byRole: "team_leader",
    createdAt: new Date(),
  });
  await doc.save();

  await Promise.all([
    recordEventActivity({
      eventId,
      actorId: auth.member.id,
      actorName: auth.member.name,
      actorRole: "team",
      activityType: "work_appreciated",
      message: `${auth.member.name} (Team Leader) reacted ${emoji} to "${doc.fileName}"${message ? `: "${message}"` : ""}`,
    }),
    ...(doc.uploadedById && doc.uploadedById !== auth.member.id
      ? [
          notifyEventParticipants({
            eventId,
            memberIds: [doc.uploadedById],
            type: "hackathon_update",
            title: `${emoji} Team Leader appreciated your work!`,
            message: `${auth.member.name} appreciated "${doc.fileName}"${message ? `: "${message}"` : ""}`,
          }),
        ]
      : []),
  ]);

  return NextResponse.json({ success: true, data: doc });
}
