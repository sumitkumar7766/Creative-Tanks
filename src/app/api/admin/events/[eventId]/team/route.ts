import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { Event } from "@/models/Event";
import { EventMembership } from "@/models/EventMembership";
import { TeamMember } from "@/models/TeamMember";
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
  const event = await Event.findById(eventId).lean();
  if (!event) {
    return NextResponse.json({ success: false, error: "Event not found" }, { status: 404 });
  }

  const body = sanitizeInput(await req.json());
  const membersInput: any[] = Array.isArray(body.members) ? body.members : [body];
  const createdOrUpdated = [];

  for (const item of membersInput) {
    if (!item.memberId || !isValidObjectId(item.memberId)) continue;
    const tm = await TeamMember.findById(item.memberId)
      .select("name avatar designation skills")
      .lean();
    if (!tm) continue;

    if (item.isTeamLeader) {
      await EventMembership.updateMany({ eventId, isTeamLeader: true }, { isTeamLeader: false });
    }

    const membership = await EventMembership.findOneAndUpdate(
      { eventId, memberId: item.memberId },
      {
        $set: {
          memberName: tm.name,
          memberAvatar: tm.avatar || "/images/logo.png",
          memberDesignation: tm.designation || "",
          memberSkills: tm.skills || [],
          role: item.role || tm.designation || "Developer",
          customRole: item.customRole || "",
          isTeamLeader: Boolean(item.isTeamLeader),
          isCoordinator: Boolean(item.isCoordinator),
          responsibilities: item.responsibilities || "",
          status: item.status || "Active",
          permissions: {
            canCreateTasks: item.permissions?.canCreateTasks ?? true,
            canAssignTasks:
              item.permissions?.canAssignTasks ?? (Boolean(item.isTeamLeader) || Boolean(item.isCoordinator)),
            canEditAllTasks:
              item.permissions?.canEditAllTasks ?? Boolean(item.isTeamLeader),
            canApproveTasks:
              item.permissions?.canApproveTasks ?? (Boolean(item.isTeamLeader) || Boolean(item.isCoordinator)),
            canUploadDocs: item.permissions?.canUploadDocs ?? true,
            canManageProject:
              item.permissions?.canManageProject ?? Boolean(item.isTeamLeader),
            canPostAnnouncements:
              item.permissions?.canPostAnnouncements ?? (Boolean(item.isTeamLeader) || Boolean(item.isCoordinator)),
            canUpdateSubmissions:
              item.permissions?.canUpdateSubmissions ?? Boolean(item.isCoordinator),
            canViewSensitiveDocs:
              item.permissions?.canViewSensitiveDocs ?? (Boolean(item.isTeamLeader) || Boolean(item.isCoordinator)),
          },
          invitedById: auth.user.id,
          invitedByName: auth.user.name,
          removedAt: undefined,
          removalReason: undefined,
        },
        $setOnInsert: { invitedAt: new Date() },
      },
      { upsert: true, new: true }
    ).lean();

    createdOrUpdated.push(membership);

    await Promise.all([
      recordEventActivity({
        eventId,
        actorId: auth.user.id,
        actorName: auth.user.name,
        actorRole: "admin",
        activityType: "member_added",
        message: `${auth.user.name} added ${tm.name} as ${item.role || "Member"}${
          item.isTeamLeader ? " (Team Leader)" : ""
        }.`,
      }),
      notifyEventParticipants({
        eventId,
        memberIds: [item.memberId],
        type: item.status === "Invited" ? "approval_requested" : "hackathon_update",
        title:
          item.status === "Invited"
            ? `Event Invitation: ${event.name}`
            : `Assigned to Event: ${event.name}`,
        message: `You were added to ${event.name} as ${item.role || "Team Member"}${
          item.isTeamLeader ? " (Team Leader)" : ""
        }.`,
      }),
    ]);
  }

  return NextResponse.json({ success: true, data: createdOrUpdated });
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ eventId: string }> }
) {
  const auth = await requireAdminApi(req, "edit");
  if ("errorResponse" in auth) return auth.errorResponse;

  const { eventId } = await context.params;
  const body = sanitizeInput(await req.json());
  if (!body.membershipId || !isValidObjectId(body.membershipId)) {
    return NextResponse.json({ success: false, error: "Invalid membershipId" }, { status: 400 });
  }

  await connectToDatabase();
  const membership = await EventMembership.findOne({ _id: body.membershipId, eventId });
  if (!membership) {
    return NextResponse.json({ success: false, error: "Membership not found" }, { status: 404 });
  }

  if (body.isTeamLeader === true) {
    await EventMembership.updateMany(
      { eventId, _id: { $ne: membership._id }, isTeamLeader: true },
      { isTeamLeader: false }
    );
  }

  if (body.role !== undefined) membership.role = body.role;
  if (body.customRole !== undefined) membership.customRole = body.customRole;
  if (typeof body.isTeamLeader === "boolean") membership.isTeamLeader = body.isTeamLeader;
  if (typeof body.isCoordinator === "boolean") membership.isCoordinator = body.isCoordinator;
  if (body.responsibilities !== undefined) membership.responsibilities = body.responsibilities;
  if (body.status !== undefined) membership.status = body.status;
  if (body.permissions && typeof body.permissions === "object") {
    membership.permissions = { ...(membership.permissions as any), ...body.permissions };
    membership.markModified("permissions");
  }

  await membership.save();

  await recordEventActivity({
    eventId,
    actorId: auth.user.id,
    actorName: auth.user.name,
    actorRole: "admin",
    activityType: "member_updated",
    message: `${auth.user.name} updated ${membership.memberName}'s event role/permissions (${membership.role} · ${membership.status}).`,
  });

  return NextResponse.json({ success: true, data: membership });
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ eventId: string }> }
) {
  const auth = await requireAdminApi(req, "edit");
  if ("errorResponse" in auth) return auth.errorResponse;

  const { eventId } = await context.params;
  const { searchParams } = new URL(req.url);
  const membershipId = searchParams.get("membershipId") || "";
  const reason = searchParams.get("reason") || "Removed by Admin";

  if (!isValidObjectId(membershipId)) {
    return NextResponse.json({ success: false, error: "Invalid membershipId" }, { status: 400 });
  }

  await connectToDatabase();
  // Soft-remove so participation history and audit records are preserved!
  const membership = await EventMembership.findOneAndUpdate(
    { _id: membershipId, eventId },
    { status: "Removed", isTeamLeader: false, removedAt: new Date(), removalReason: reason },
    { new: true }
  );
  if (!membership) {
    return NextResponse.json({ success: false, error: "Membership not found" }, { status: 404 });
  }

  await recordEventActivity({
    eventId,
    actorId: auth.user.id,
    actorName: auth.user.name,
    actorRole: "admin",
    activityType: "member_removed",
    message: `${auth.user.name} removed ${membership.memberName} from active event team (${reason}). Historical records preserved.`,
  });

  return NextResponse.json({ success: true, data: membership });
}
