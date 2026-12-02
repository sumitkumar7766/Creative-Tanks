import { NextRequest, NextResponse } from "next/server";
import { requireTeamApi } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { Event } from "@/models/Event";
import { EventMembership } from "@/models/EventMembership";
import { EventTask } from "@/models/EventTask";
import { EventDocument } from "@/models/EventDocument";
import { EventCollaboration } from "@/models/EventCollaboration";
import {
  getMemberEventAccess,
  computeEventProgressBreakdown,
  recalculateAndSaveEventProgress,
  recordEventActivity,
  notifyEventParticipants,
} from "@/lib/event-access";
import { sanitizeInput } from "@/lib/rate-limit";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ eventId: string }> }
) {
  const auth = await requireTeamApi(req);
  if ("errorResponse" in auth) return auth.errorResponse;

  const { eventId } = await context.params;
  await connectToDatabase();

  // Verify membership strictly (no cross-event unauthorized access)
  const myMembership = await getMemberEventAccess(eventId, auth.member.id, true);
  if (!myMembership) {
    return NextResponse.json(
      { success: false, error: "Access denied: you are not a participant in this event." },
      { status: 403 }
    );
  }

  const event = await Event.findById(eventId)
    .select("-internalNotes")
    .lean();

  if (!event || !event.isPublishedToParticipants) {
    return NextResponse.json({ success: false, error: "Event not found or not published." }, { status: 404 });
  }

  const canSeeCoordinatorsDocs =
    myMembership.isTeamLeader ||
    myMembership.isCoordinator ||
    Boolean(myMembership.permissions?.canViewSensitiveDocs);

  const docVisibilityFilter: Record<string, any> = canSeeCoordinatorsDocs
    ? { visibility: { $in: ["team", "coordinators_only"] } }
    : { visibility: "team", isSensitive: false };

  const [memberships, tasks, documents, collaborations] = await Promise.all([
    EventMembership.find({ eventId, status: { $ne: "Removed" } })
      .sort({ isTeamLeader: -1, createdAt: 1 })
      .lean(),
    EventTask.find({ eventId })
      .select("-internalNotes")
      .sort({ dueDate: 1, createdAt: -1 })
      .lean(),
    EventDocument.find({ eventId, ...docVisibilityFilter })
      .sort({ createdAt: -1 })
      .lean(),
    EventCollaboration.find({ eventId, visibility: "team" })
      .sort({ isPinned: -1, createdAt: -1 })
      .limit(120)
      .lean(),
  ]);

  const breakdown = computeEventProgressBreakdown(event, tasks, memberships);

  return NextResponse.json({
    success: true,
    data: {
      event,
      myMembership,
      memberships,
      tasks,
      documents,
      collaborations,
      breakdown,
    },
  });
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ eventId: string }> }
) {
  const auth = await requireTeamApi(req);
  if ("errorResponse" in auth) return auth.errorResponse;

  const { eventId } = await context.params;
  await connectToDatabase();

  const body = sanitizeInput(await req.json());

  // 1. Invitation response (Accepted / Declined)
  if (body.invitationAction === "accept" || body.invitationAction === "decline") {
    const inv = await getMemberEventAccess(eventId, auth.member.id, true);
    if (!inv) {
      return NextResponse.json({ success: false, error: "Invitation not found." }, { status: 404 });
    }
    const newStatus = body.invitationAction === "accept" ? "Active" : "Declined";
    await EventMembership.findByIdAndUpdate(inv._id, {
      status: newStatus,
      respondedAt: new Date(),
    });
    const ev = await Event.findById(eventId).select("name").lean();
    await Promise.all([
      recordEventActivity({
        eventId,
        actorId: auth.member.id,
        actorName: auth.member.name,
        actorRole: "team",
        activityType: body.invitationAction === "accept" ? "invitation_accepted" : "invitation_declined",
        message: `${auth.member.name} ${body.invitationAction === "accept" ? "accepted" : "declined"} the invitation to ${ev?.name || "event"}.`,
      }),
      notifyEventParticipants({
        eventId,
        excludeMemberId: auth.member.id,
        includeAdmins: true,
        type: "hackathon_update",
        title: `Event Invitation ${body.invitationAction === "accept" ? "Accepted" : "Declined"}`,
        message: `${auth.member.name} ${body.invitationAction === "accept" ? "joined" : "declined"} ${ev?.name || "the event"}.`,
      }),
    ]);
    return NextResponse.json({ success: true, status: newStatus });
  }

  // Require active accepted workspace access for all further updates
  const membership = await getMemberEventAccess(eventId, auth.member.id, false);
  if (!membership) {
    return NextResponse.json({ success: false, error: "Event access denied." }, { status: 403 });
  }

  // 2. Member submits their own certificate & achievement proof for Admin verification
  if (body.submitAchievementProof) {
    const updated = await EventMembership.findByIdAndUpdate(
      membership._id,
      {
        individualCertificateUrl: body.individualCertificateUrl || membership.individualCertificateUrl,
        individualProofUrl: body.individualProofUrl || membership.individualProofUrl,
        individualAward: body.individualAward || membership.individualAward,
        achievementVerificationStatus: "pending",
      },
      { new: true }
    );
    const ev = await Event.findById(eventId).select("name").lean();
    await Promise.all([
      recordEventActivity({
        eventId,
        actorId: auth.member.id,
        actorName: auth.member.name,
        actorRole: "team",
        activityType: "achievement_submitted",
        message: `${auth.member.name} submitted certificate/achievement proof for Admin verification.`,
      }),
      notifyEventParticipants({
        eventId,
        memberIds: [],
        includeAdmins: true,
        type: "approval_requested",
        title: `Achievement Proof Submitted: ${ev?.name || "Event"}`,
        message: `${auth.member.name} submitted certificate/proof for Admin verification.`,
      }),
    ]);
    return NextResponse.json({ success: true, data: updated });
  }

  // 3. Authorized Team Lead / Project Manager updates Project Link fields
  if (body.projectLink) {
    if (!membership.isTeamLeader && !membership.isCoordinator && !membership.permissions?.canManageProject) {
      return NextResponse.json(
        { success: false, error: "Permission denied: cannot modify event project links." },
        { status: 403 }
      );
    }
    const event = await Event.findById(eventId);
    if (!event) return NextResponse.json({ success: false, error: "Event not found" }, { status: 404 });
    event.projectLink = { ...(event.projectLink as any), ...body.projectLink };
    event.markModified("projectLink");
    await event.save();
    await recordEventActivity({
      eventId,
      actorId: auth.member.id,
      actorName: auth.member.name,
      actorRole: "team",
      activityType: "project_updated",
      message: `${auth.member.name} updated event project details (${event.projectLink.developmentStage}).`,
    });
    return NextResponse.json({ success: true, data: event.projectLink });
  }

  // 4. Authorized Coordinator updates Submission Checklist items
  if (body.checklistToggleId) {
    if (!membership.isTeamLeader && !membership.isCoordinator && !membership.permissions?.canUpdateSubmissions) {
      return NextResponse.json(
        { success: false, error: "Permission denied: cannot update submission checklist." },
        { status: 403 }
      );
    }
    const event = await Event.findById(eventId);
    if (!event) return NextResponse.json({ success: false, error: "Event not found" }, { status: 404 });
    event.registration.checklist = (event.registration.checklist || []).map((c: any) =>
      c.id === body.checklistToggleId
        ? { ...c, completed: !c.completed, completedBy: auth.member.name, completedAt: new Date() }
        : c
    );
    event.markModified("registration");
    await event.save();
    await recalculateAndSaveEventProgress(eventId);
    return NextResponse.json({ success: true, data: event.registration });
  }

  return NextResponse.json({ success: false, error: "No valid action provided" }, { status: 400 });
}
