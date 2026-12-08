import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { Event } from "@/models/Event";
import { EventTask } from "@/models/EventTask";
import { EventMembership } from "@/models/EventMembership";
import {
  isValidObjectId,
  recalculateAndSaveEventProgress,
  recordEventActivity,
  notifyEventParticipants,
} from "@/lib/event-access";
import { sanitizeInput } from "@/lib/rate-limit";

function uid() {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ eventId: string }> }
) {
  const auth = await requireAdminApi(req, "create");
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
  if (!body.title || String(body.title).trim().length < 2) {
    return NextResponse.json({ success: false, error: "Task title is required." }, { status: 400 });
  }

  const assignedIds: string[] = Array.isArray(body.assignedTo)
    ? body.assignedTo
    : body.assignedTo
    ? [body.assignedTo]
    : [];

  // Map assigned names from event team memberships
  const memberships = await EventMembership.find({ eventId, memberId: { $in: assignedIds } }).lean();
  const assignedNames = memberships.map((m) => m.memberName);

  const task = await EventTask.create({
    eventId,
    linkedProjectId: body.linkedProjectId || event.projectLink?.linkedProjectId || "",
    title: String(body.title).trim(),
    description: body.description || "",
    category: body.category || "Development",
    priority: body.priority || "Normal",
    status: assignedIds.length > 0 && !body.status ? "Assigned" : body.status || "To Do",
    weight: Math.min(10, Math.max(1, Number(body.weight) || 1)),
    progress: Number(body.progress) || 0,
    createdById: auth.user.id,
    createdByName: auth.user.name,
    createdByRole: "admin",
    assignedTo: assignedIds,
    assignedNames,
    reviewerId: body.reviewerId || auth.user.id,
    reviewerName: body.reviewerName || auth.user.name,
    startDate: body.startDate || undefined,
    dueDate: body.dueDate || undefined,
    estimatedHours: Number(body.estimatedHours) || 0,
    checklist: Array.isArray(body.checklist) ? body.checklist : [],
    dependencies: Array.isArray(body.dependencies) ? body.dependencies : [],
    attachments: Array.isArray(body.attachments) ? body.attachments : [],
    referenceLinks: Array.isArray(body.referenceLinks) ? body.referenceLinks : [],
    internalNotes: body.internalNotes || "",
    history: [
      {
        action: "created",
        actorId: auth.user.id,
        actorName: auth.user.name,
        detail: `Task created${assignedNames.length ? ` and assigned to ${assignedNames.join(", ")}` : ""}`,
        at: new Date(),
      },
    ],
  });

  await Promise.all([
    recalculateAndSaveEventProgress(eventId),
    recordEventActivity({
      eventId,
      actorId: auth.user.id,
      actorName: auth.user.name,
      actorRole: "admin",
      activityType: "task_created",
      relatedTaskId: task._id.toString(),
      message: `${auth.user.name} created task "${task.title}" (${task.priority}).`,
    }),
    ...(assignedIds.length > 0
      ? [
          notifyEventParticipants({
            eventId,
            memberIds: assignedIds,
            type: "task_assigned",
            title: `New Event Task: ${task.title}`,
            message: `${auth.user.name} assigned "${task.title}" in ${event.name}.`,
            linkSuffix: `?tab=tasks`,
          }),
        ]
      : []),
  ]);

  return NextResponse.json({ success: true, data: task }, { status: 201 });
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ eventId: string }> }
) {
  const auth = await requireAdminApi(req, "edit");
  if ("errorResponse" in auth) return auth.errorResponse;

  const { eventId } = await context.params;
  const body = sanitizeInput(await req.json());
  if (!body.taskId || !isValidObjectId(body.taskId)) {
    return NextResponse.json({ success: false, error: "Invalid taskId" }, { status: 400 });
  }

  await connectToDatabase();
  const task = await EventTask.findOne({ _id: body.taskId, eventId });
  if (!task) {
    return NextResponse.json({ success: false, error: "Task not found" }, { status: 404 });
  }

  // Appreciation reaction from Admin
  if (body.appreciation?.emoji) {
    const emoji = String(body.appreciation.emoji).slice(0, 12);
    const message = String(body.appreciation.message || "").trim().slice(0, 8000);
    task.appreciations = task.appreciations || [];
    task.appreciations.push({
      id: uid(),
      emoji,
      message,
      byId: auth.user.id,
      byName: auth.user.name,
      byRole: "admin",
      createdAt: new Date(),
    });
    task.history.push({
      action: "appreciated",
      actorId: auth.user.id,
      actorName: auth.user.name,
      detail: `Appreciated ${emoji}${message ? `: ${message}` : ""}`,
      at: new Date(),
    });
    await task.save();
    await notifyEventParticipants({
      eventId,
      memberIds: task.assignedTo,
      type: "task_updated",
      title: `${emoji} Your task work was appreciated!`,
      message: `${auth.user.name} appreciated "${task.title}"${message ? `: "${message}"` : ""}`,
    });
    return NextResponse.json({ success: true, data: task });
  }

  // Comment action
  if (body.addComment) {
    task.comments.push({
      id: uid(),
      authorId: auth.user.id,
      authorName: auth.user.name,
      authorRole: auth.user.role,
      message: String(body.addComment),
      mentions: Array.isArray(body.mentions) ? body.mentions : [],
      createdAt: new Date(),
    });
    task.history.push({
      action: "comment",
      actorId: auth.user.id,
      actorName: auth.user.name,
      detail: `Added comment`,
      at: new Date(),
    });
    await task.save();
    await notifyEventParticipants({
      eventId,
      memberIds: task.assignedTo,
      type: "task_updated",
      title: `Task Comment: ${task.title}`,
      message: `${auth.user.name} commented on "${task.title}": ${String(body.addComment).slice(0, 80)}`,
    });
    return NextResponse.json({ success: true, data: task });
  }

  // Review approval or revision request
  if (body.reviewDecision === "approve") {
    task.status = "Completed";
    task.progress = 100;
    task.completedAt = new Date();
    task.reviewedByName = auth.user.name;
    task.reviewedAt = new Date();
    task.reviewNote = body.reviewNote || "Approved by Admin";
    task.history.push({
      action: "approved",
      actorId: auth.user.id,
      actorName: auth.user.name,
      detail: `Approved & marked Completed. ${task.reviewNote}`,
      at: new Date(),
    });
    await notifyEventParticipants({
      eventId,
      memberIds: task.assignedTo,
      type: "task_updated",
      title: `Task Approved: ${task.title}`,
      message: `${auth.user.name} approved "${task.title}".`,
    });
  } else if (body.reviewDecision === "revision") {
    task.status = "Revision Required";
    task.reviewedByName = auth.user.name;
    task.reviewedAt = new Date();
    task.reviewNote = body.reviewNote || "Revision requested";
    task.history.push({
      action: "revision_requested",
      actorId: auth.user.id,
      actorName: auth.user.name,
      detail: `Requested revision: ${task.reviewNote}`,
      at: new Date(),
    });
    await notifyEventParticipants({
      eventId,
      memberIds: task.assignedTo,
      type: "task_updated",
      title: `Revision Requested: ${task.title}`,
      message: `${auth.user.name} requested changes on "${task.title}": ${task.reviewNote}`,
    });
  } else {
    if (body.title !== undefined) task.title = body.title;
    if (body.description !== undefined) task.description = body.description;
    if (body.category !== undefined) task.category = body.category;
    if (body.priority !== undefined) task.priority = body.priority;
    if (body.weight !== undefined) task.weight = Number(body.weight) || 1;
    if (body.dueDate !== undefined) task.dueDate = body.dueDate || undefined;
    if (body.estimatedHours !== undefined) task.estimatedHours = Number(body.estimatedHours) || 0;
    if (body.internalNotes !== undefined) task.internalNotes = body.internalNotes;
    if (body.blockerReason !== undefined) task.blockerReason = body.blockerReason;
    if (Array.isArray(body.checklist)) task.checklist = body.checklist;
    if (Array.isArray(body.assignedTo)) {
      const memberships = await EventMembership.find({
        eventId,
        memberId: { $in: body.assignedTo },
      }).lean();
      task.assignedTo = body.assignedTo;
      task.assignedNames = memberships.map((m) => m.memberName);
    }
    if (body.status !== undefined && body.status !== task.status) {
      task.status = body.status;
      if (body.status === "Completed") {
        task.progress = 100;
        task.completedAt = new Date();
      }
      task.history.push({
        action: "status_changed",
        actorId: auth.user.id,
        actorName: auth.user.name,
        detail: `Changed status to ${body.status}`,
        at: new Date(),
      });
    }
    if (typeof body.progress === "number" && body.status !== "Completed") {
      task.progress = Math.min(100, Math.max(0, body.progress));
    }
  }

  await task.save();
  await Promise.all([
    recalculateAndSaveEventProgress(eventId),
    recordEventActivity({
      eventId,
      actorId: auth.user.id,
      actorName: auth.user.name,
      actorRole: "admin",
      activityType: "task_updated",
      relatedTaskId: task._id.toString(),
      message: `${auth.user.name} updated task "${task.title}" (${task.status} · ${task.progress}%).`,
    }),
  ]);

  return NextResponse.json({ success: true, data: task });
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ eventId: string }> }
) {
  const auth = await requireAdminApi(req, "delete");
  if ("errorResponse" in auth) return auth.errorResponse;

  const { eventId } = await context.params;
  const { searchParams } = new URL(req.url);
  const taskId = searchParams.get("taskId") || "";
  if (!isValidObjectId(taskId)) {
    return NextResponse.json({ success: false, error: "Invalid taskId" }, { status: 400 });
  }

  await connectToDatabase();
  const task = await EventTask.findOneAndDelete({ _id: taskId, eventId });
  if (!task) {
    return NextResponse.json({ success: false, error: "Task not found" }, { status: 404 });
  }

  await Promise.all([
    recalculateAndSaveEventProgress(eventId),
    recordEventActivity({
      eventId,
      actorId: auth.user.id,
      actorName: auth.user.name,
      actorRole: "admin",
      activityType: "task_deleted",
      message: `${auth.user.name} removed task "${task.title}".`,
    }),
  ]);

  return NextResponse.json({ success: true });
}
