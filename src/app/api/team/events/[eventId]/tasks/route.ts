import { NextRequest, NextResponse } from "next/server";
import { requireTeamApi } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { Event } from "@/models/Event";
import { EventMembership } from "@/models/EventMembership";
import { EventTask } from "@/models/EventTask";
import {
  getMemberEventAccess,
  isValidObjectId,
  recalculateAndSaveEventProgress,
  recordEventActivity,
  notifyEventParticipants,
  WORKSPACE_ACCESS_STATUSES,
} from "@/lib/event-access";
import { sanitizeInput } from "@/lib/rate-limit";

function uid() {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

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
    (!event.permissionsConfig?.allowMemberTaskCreation || !membership.permissions?.canCreateTasks)
  ) {
    return NextResponse.json(
      { success: false, error: "You do not have permission to create tasks in this event." },
      { status: 403 }
    );
  }

  const body = sanitizeInput(await req.json());
  if (!body.title || String(body.title).trim().length < 2) {
    return NextResponse.json({ success: false, error: "Task title is required." }, { status: 400 });
  }

  let requestedAssignees: string[] = Array.isArray(body.assignedTo)
    ? body.assignedTo
    : body.assignedTo
    ? [body.assignedTo]
    : [auth.member.id];

  // Check if assigning to peers other than self is allowed
  const assigningToOthers = requestedAssignees.some((id) => id !== auth.member.id);
  if (
    assigningToOthers &&
    !membership.isTeamLeader &&
    !membership.isCoordinator &&
    (!event.permissionsConfig?.allowPeerTaskAssignment || !membership.permissions?.canAssignTasks)
  ) {
    return NextResponse.json(
      { success: false, error: "You do not have permission to assign tasks to other team members." },
      { status: 403 }
    );
  }

  // Strictly block assigning tasks to people OUTSIDE this event's team
  const validTeamMembers = await EventMembership.find({
    eventId,
    memberId: { $in: requestedAssignees },
    status: { $in: WORKSPACE_ACCESS_STATUSES },
  }).lean();

  if (validTeamMembers.length !== requestedAssignees.length) {
    return NextResponse.json(
      { success: false, error: "All task assignees must be active participants in this event." },
      { status: 403 }
    );
  }

  requestedAssignees = validTeamMembers.map((m) => m.memberId);
  const assignedNames = validTeamMembers.map((m) => m.memberName);

  const task = await EventTask.create({
    eventId,
    linkedProjectId: event.projectLink?.linkedProjectId || "",
    title: String(body.title).trim(),
    description: body.description || "",
    category: body.category || "Development",
    priority: body.priority || "Normal",
    status: requestedAssignees.length > 0 ? "Assigned" : "To Do",
    weight: Math.min(10, Math.max(1, Number(body.weight) || 1)),
    progress: 0,
    createdById: auth.member.id,
    createdByName: auth.member.name,
    createdByRole: "team",
    assignedTo: requestedAssignees,
    assignedNames,
    reviewerId: body.reviewerId || "",
    reviewerName: body.reviewerName || "",
    dueDate: body.dueDate || undefined,
    estimatedHours: Number(body.estimatedHours) || 0,
    checklist: Array.isArray(body.checklist) ? body.checklist : [],
    referenceLinks: Array.isArray(body.referenceLinks) ? body.referenceLinks : [],
    history: [
      {
        action: "created",
        actorId: auth.member.id,
        actorName: auth.member.name,
        detail: `Task created by ${auth.member.name} for ${assignedNames.join(", ")}`,
        at: new Date(),
      },
    ],
  });

  await Promise.all([
    recalculateAndSaveEventProgress(eventId),
    recordEventActivity({
      eventId,
      actorId: auth.member.id,
      actorName: auth.member.name,
      actorRole: "team",
      activityType: "task_created",
      relatedTaskId: task._id.toString(),
      message: `${auth.member.name} created task "${task.title}" (${assignedNames.join(", ")}).`,
    }),
    notifyEventParticipants({
      eventId,
      memberIds: requestedAssignees,
      excludeMemberId: auth.member.id,
      includeAdmins: true,
      type: "task_assigned",
      title: `Task Assigned: ${task.title}`,
      message: `${auth.member.name} assigned you "${task.title}" in ${event.name}.`,
    }),
  ]);

  return NextResponse.json({ success: true, data: task }, { status: 201 });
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
  if (!membership) {
    return NextResponse.json({ success: false, error: "Event access denied." }, { status: 403 });
  }

  const body = sanitizeInput(await req.json());
  if (!body.taskId || !isValidObjectId(body.taskId)) {
    return NextResponse.json({ success: false, error: "Invalid taskId" }, { status: 400 });
  }

  // Strictly scope task lookup by BOTH _id AND eventId to prevent cross-event access
  const task = await EventTask.findOne({ _id: body.taskId, eventId });
  if (!task) {
    return NextResponse.json({ success: false, error: "Task not found in this event." }, { status: 404 });
  }

  const isAssignee = task.assignedTo.includes(auth.member.id);
  const canManageAll =
    membership.isTeamLeader ||
    membership.isCoordinator ||
    Boolean(membership.permissions?.canEditAllTasks);
  const canReview =
    membership.isTeamLeader ||
    membership.isCoordinator ||
    Boolean(membership.permissions?.canApproveTasks) ||
    task.reviewerId === auth.member.id;

  // Comment on any visible event task
  if (body.appreciation?.emoji) {
    if (!membership.isTeamLeader && !membership.isCoordinator) {
      return NextResponse.json(
        { success: false, error: "Only Team Leaders or Coordinators can appreciate task work." },
        { status: 403 }
      );
    }
    const emoji = String(body.appreciation.emoji).slice(0, 12);
    const message = String(body.appreciation.message || "").trim().slice(0, 8000);
    task.appreciations = task.appreciations || [];
    task.appreciations.push({
      id: uid(),
      emoji,
      message,
      byId: auth.member.id,
      byName: auth.member.name,
      byRole: "team_leader",
      createdAt: new Date(),
    });
    task.history.push({
      action: "appreciated",
      actorId: auth.member.id,
      actorName: auth.member.name,
      detail: `Appreciated ${emoji}${message ? `: ${message}` : ""}`,
      at: new Date(),
    });
    await task.save();
    await notifyEventParticipants({
      eventId,
      memberIds: task.assignedTo,
      excludeMemberId: auth.member.id,
      type: "task_updated",
      title: `${emoji} Team Leader appreciated your work!`,
      message: `${auth.member.name} appreciated "${task.title}"${message ? `: "${message}"` : ""}`,
    });
    return NextResponse.json({ success: true, data: task });
  }

  if (body.addComment) {
    task.comments.push({
      id: uid(),
      authorId: auth.member.id,
      authorName: auth.member.name,
      authorRole: membership.role,
      message: String(body.addComment),
      mentions: Array.isArray(body.mentions) ? body.mentions : [],
      createdAt: new Date(),
    });
    await task.save();
    await notifyEventParticipants({
      eventId,
      memberIds: task.assignedTo,
      excludeMemberId: auth.member.id,
      includeAdmins: true,
      type: "task_updated",
      title: `Comment on ${task.title}`,
      message: `${auth.member.name}: ${String(body.addComment).slice(0, 90)}`,
    });
    return NextResponse.json({ success: true, data: task });
  }

  if (!isAssignee && !canManageAll && !canReview) {
    return NextResponse.json(
      { success: false, error: "You can only update tasks assigned to you." },
      { status: 403 }
    );
  }

  // Log work hours
  if (body.logHours && Number(body.logHours.hours) > 0) {
    const hrs = Number(body.logHours.hours);
    task.workLogs.push({
      id: uid(),
      memberId: auth.member.id,
      memberName: auth.member.name,
      hours: hrs,
      summary: body.logHours.summary || "Worked on task",
      loggedAt: new Date(),
    });
    task.actualHours = (task.actualHours || 0) + hrs;
    task.history.push({
      action: "work_logged",
      actorId: auth.member.id,
      actorName: auth.member.name,
      detail: `Logged ${hrs}h: ${body.logHours.summary || ""}`,
      at: new Date(),
    });
  }

  // Review action by Team Leader / Reviewer
  if (body.reviewDecision === "approve" || body.reviewDecision === "revision") {
    if (!canReview) {
      return NextResponse.json({ success: false, error: "Not authorized to review tasks." }, { status: 403 });
    }
    if (body.reviewDecision === "approve") {
      task.status = "Completed";
      task.progress = 100;
      task.completedAt = new Date();
      task.reviewedByName = auth.member.name;
      task.reviewedAt = new Date();
      task.reviewNote = body.reviewNote || "Approved";
      task.history.push({
        action: "approved",
        actorId: auth.member.id,
        actorName: auth.member.name,
        detail: `Approved task completion`,
        at: new Date(),
      });
    } else {
      task.status = "Revision Required";
      task.reviewedByName = auth.member.name;
      task.reviewedAt = new Date();
      task.reviewNote = body.reviewNote || "Revision needed";
      task.history.push({
        action: "revision_requested",
        actorId: auth.member.id,
        actorName: auth.member.name,
        detail: `Requested revision: ${task.reviewNote}`,
        at: new Date(),
      });
    }
    await notifyEventParticipants({
      eventId,
      memberIds: task.assignedTo,
      excludeMemberId: auth.member.id,
      includeAdmins: true,
      type: "task_updated",
      title: `Task ${body.reviewDecision === "approve" ? "Approved" : "Needs Revision"}: ${task.title}`,
      message: `${auth.member.name}: ${task.reviewNote}`,
    });
  } else {
    // Member task update: cannot self-approve to Completed if review is required!
    const event = await Event.findById(eventId).select("permissionsConfig name").lean();
    if (body.status) {
      let nextStatus = body.status;
      if (nextStatus === "Completed" && event?.permissionsConfig?.requireTaskReview && !canReview) {
        nextStatus = "Under Review";
      }
      task.status = nextStatus;
      if (nextStatus === "Completed") {
        task.progress = 100;
        task.completedAt = new Date();
      }
      task.history.push({
        action: "status_updated",
        actorId: auth.member.id,
        actorName: auth.member.name,
        detail: `Status -> ${nextStatus}`,
        at: new Date(),
      });
      if (nextStatus === "Under Review" || nextStatus === "Blocked") {
        await notifyEventParticipants({
          eventId,
          excludeMemberId: auth.member.id,
          includeAdmins: true,
          type: "task_updated",
          title:
            nextStatus === "Under Review"
              ? `Task Submitted for Review: ${task.title}`
              : `Blocker Reported: ${task.title}`,
          message:
            nextStatus === "Blocked"
              ? `${auth.member.name} reported blocker: ${body.blockerReason || "Needs help"}`
              : `${auth.member.name} submitted "${task.title}" for review.`,
        });
      }
    }

    if (typeof body.progress === "number" && task.status !== "Completed") {
      task.progress = Math.min(100, Math.max(0, body.progress));
    }
    if (body.blockerReason !== undefined) task.blockerReason = body.blockerReason;
    if (typeof body.helpRequested === "boolean") task.helpRequested = body.helpRequested;
    if (body.helpRequestNote !== undefined) task.helpRequestNote = body.helpRequestNote;
    if (Array.isArray(body.checklist)) task.checklist = body.checklist;
    if (Array.isArray(body.attachments)) task.attachments = body.attachments;
  }

  await task.save();
  await Promise.all([
    recalculateAndSaveEventProgress(eventId),
    recordEventActivity({
      eventId,
      actorId: auth.member.id,
      actorName: auth.member.name,
      actorRole: "team",
      activityType: "task_updated",
      relatedTaskId: task._id.toString(),
      message: `${auth.member.name} updated task "${task.title}" (${task.status} · ${task.progress}%).`,
    }),
  ]);

  return NextResponse.json({ success: true, data: task });
}
