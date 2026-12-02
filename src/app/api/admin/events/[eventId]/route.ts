import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { Event } from "@/models/Event";
import { EventMembership } from "@/models/EventMembership";
import { EventTask } from "@/models/EventTask";
import { EventDocument } from "@/models/EventDocument";
import { EventCollaboration } from "@/models/EventCollaboration";
import { TeamMember } from "@/models/TeamMember";
import { Project } from "@/models/Project";
import {
  isValidObjectId,
  computeEventProgressBreakdown,
  recalculateAndSaveEventProgress,
  recordEventActivity,
  notifyEventParticipants,
} from "@/lib/event-access";
import { logActivity } from "@/lib/activity";
import { sanitizeInput } from "@/lib/rate-limit";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ eventId: string }> }
) {
  const auth = await requireAdminApi(req, "view");
  if ("errorResponse" in auth) return auth.errorResponse;

  const { eventId } = await context.params;
  if (!isValidObjectId(eventId)) {
    return NextResponse.json({ success: false, error: "Invalid event ID" }, { status: 400 });
  }

  await connectToDatabase();
  const [event, memberships, tasks, documents, collaborations, availableMembers, availableProjects] =
    await Promise.all([
      Event.findById(eventId).lean(),
      EventMembership.find({ eventId }).sort({ isTeamLeader: -1, createdAt: 1 }).lean(),
      EventTask.find({ eventId }).sort({ dueDate: 1, createdAt: -1 }).lean(),
      EventDocument.find({ eventId }).sort({ createdAt: -1 }).lean(),
      EventCollaboration.find({ eventId }).sort({ isPinned: -1, createdAt: -1 }).limit(150).lean(),
      TeamMember.find({ accountStatus: { $nin: ["archived", "suspended"] } })
        .select("name email avatar designation skills username accountStatus")
        .sort({ name: 1 })
        .lean(),
      Project.find({}).select("title slug category status agencyStatus githubUrl liveUrl figmaUrl technologies").sort({ createdAt: -1 }).lean(),
    ]);

  if (!event) {
    return NextResponse.json({ success: false, error: "Event not found" }, { status: 404 });
  }

  const breakdown = computeEventProgressBreakdown(event, tasks, memberships);

  return NextResponse.json({
    success: true,
    data: {
      event,
      memberships,
      tasks,
      documents,
      collaborations,
      breakdown,
      availableMembers,
      availableProjects,
    },
  });
}

export async function PATCH(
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
  const event = await Event.findById(eventId);
  if (!event) {
    return NextResponse.json({ success: false, error: "Event not found" }, { status: 404 });
  }

  const body = sanitizeInput(await req.json());
  const dateChanged =
    (body.submissionDeadline &&
      String(body.submissionDeadline) !== String(event.submissionDeadline || "")) ||
    (body.startDate && String(body.startDate) !== String(event.startDate || ""));

  // Manual progress adjustment requires mandatory reason & audit record
  if (body.progressMode === "manual" && typeof body.manualProgressAdjustment === "number") {
    if (!body.manualProgressReason || String(body.manualProgressReason).trim().length < 3) {
      return NextResponse.json(
        { success: false, error: "Mandatory reason required for manual progress adjustment." },
        { status: 400 }
      );
    }
    event.progressMode = "manual";
    event.manualProgressAdjustment = Math.min(100, Math.max(0, Number(body.manualProgressAdjustment)));
    event.manualProgressReason = String(body.manualProgressReason).trim();
    await recordEventActivity({
      eventId,
      actorId: auth.user.id,
      actorName: auth.user.name,
      actorRole: "admin",
      activityType: "progress_adjusted",
      message: `${auth.user.name} manually adjusted event progress to ${event.manualProgressAdjustment}%. Reason: ${event.manualProgressReason}`,
    });
  } else if (body.progressMode === "weighted") {
    event.progressMode = "weighted";
  }

  // Archive / Restore handling
  if (typeof body.isArchived === "boolean" && body.isArchived !== event.isArchived) {
    event.isArchived = body.isArchived;
    event.archivedAt = body.isArchived ? new Date() : undefined;
    if (body.isArchived && event.status !== "completed") {
      event.status = "archived";
    } else if (!body.isArchived && event.status === "archived") {
      event.status = "completed";
    }
    await recordEventActivity({
      eventId,
      actorId: auth.user.id,
      actorName: auth.user.name,
      actorRole: "admin",
      activityType: body.isArchived ? "event_archived" : "event_restored",
      message: `${auth.user.name} ${body.isArchived ? "archived" : "restored"} event "${event.name}".`,
    });
  }

  // Updatable nested blocks & scalar fields
  const scalarFields = [
    "name",
    "category",
    "organizer",
    "description",
    "logoUrl",
    "bannerUrl",
    "thumbnailUrl",
    "eventYear",
    "mode",
    "venue",
    "city",
    "state",
    "country",
    "websiteUrl",
    "registrationUrl",
    "unstopUrl",
    "officialUrl",
    "contactInfo",
    "registrationStartDate",
    "registrationDeadline",
    "teamFormationDeadline",
    "startDate",
    "endDate",
    "submissionDeadline",
    "resultAnnouncementDate",
    "eligibilityCriteria",
    "participationRules",
    "themes",
    "problemStatements",
    "tracks",
    "teamSizeLimit",
    "requiredDocuments",
    "submissionRequirements",
    "registrationFee",
    "prizePool",
    "coordinatorId",
    "coordinatorName",
    "projectManagerId",
    "projectManagerName",
    "internalNotes",
    "priority",
    "status",
    "isPublishedToParticipants",
    "milestones",
    "permissionsConfig",
  ] as const;

  for (const field of scalarFields) {
    if (body[field] !== undefined) {
      (event as any)[field] = body[field];
    }
  }

  if (body.registration && typeof body.registration === "object") {
    event.registration = { ...(event.registration as any), ...body.registration };
    event.markModified("registration");
    await recordEventActivity({
      eventId,
      actorId: auth.user.id,
      actorName: auth.user.name,
      actorRole: "admin",
      activityType: "registration_updated",
      message: `${auth.user.name} updated registration/submission tracker (${event.registration.status} · ${event.registration.submissionStatus}).`,
    });
  }

  if (body.projectLink && typeof body.projectLink === "object") {
    event.projectLink = { ...(event.projectLink as any), ...body.projectLink };
    event.markModified("projectLink");
    await recordEventActivity({
      eventId,
      actorId: auth.user.id,
      actorName: auth.user.name,
      actorRole: "admin",
      activityType: "project_updated",
      message: `${auth.user.name} updated linked project (${event.projectLink.projectName || "Linked Project"} · Stage: ${event.projectLink.developmentStage}).`,
    });
  }

  await event.save();
  await recalculateAndSaveEventProgress(eventId);

  if (dateChanged) {
    await notifyEventParticipants({
      eventId,
      type: "hackathon_update",
      title: `Event Dates Updated: ${event.name}`,
      message: `${auth.user.name} updated key dates/deadlines for ${event.name}.`,
    });
  }

  await logActivity({
    user: { id: auth.user.id, email: auth.user.email, role: auth.user.role },
    action: "event_updated",
    entityType: "event",
    entityId: eventId,
    details: `Updated event "${event.name}"`,
  });

  const updated = await Event.findById(eventId).lean();
  return NextResponse.json({ success: true, data: updated });
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ eventId: string }> }
) {
  const auth = await requireAdminApi(req, "delete");
  if ("errorResponse" in auth) return auth.errorResponse;

  const { eventId } = await context.params;
  if (!isValidObjectId(eventId)) {
    return NextResponse.json({ success: false, error: "Invalid event ID" }, { status: 400 });
  }

  await connectToDatabase();
  const ev = await Event.findByIdAndDelete(eventId);
  if (!ev) {
    return NextResponse.json({ success: false, error: "Event not found" }, { status: 404 });
  }

  await Promise.all([
    EventMembership.deleteMany({ eventId }),
    EventTask.deleteMany({ eventId }),
    EventDocument.deleteMany({ eventId }),
    EventCollaboration.deleteMany({ eventId }),
    logActivity({
      user: { id: auth.user.id, email: auth.user.email, role: auth.user.role },
      action: "event_deleted",
      entityType: "event",
      entityId: eventId,
      details: `Deleted event "${ev.name}"`,
    }),
  ]);

  return NextResponse.json({ success: true, message: "Event deleted" });
}
