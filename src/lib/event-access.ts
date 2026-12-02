import mongoose from "mongoose";
import { Event, IEvent } from "@/models/Event";
import { EventMembership, IEventMembership } from "@/models/EventMembership";
import { EventTask, IEventTask } from "@/models/EventTask";
import { EventCollaboration } from "@/models/EventCollaboration";
import { sendPortalNotification } from "@/lib/project-progress";

export const ACTIVE_PARTICIPANT_STATUSES = ["Invited", "Accepted", "Active", "Completed"] as const;
export const WORKSPACE_ACCESS_STATUSES = ["Accepted", "Active", "Completed"] as const;

export function isValidObjectId(id: string): boolean {
  return mongoose.Types.ObjectId.isValid(id);
}

/**
 * Verifies a team member's membership in a specific event.
 * Never allows cross-event access or removed/declined access.
 */
export async function getMemberEventAccess(
  eventId: string,
  memberId: string,
  allowInvited = false
): Promise<IEventMembership | null> {
  if (!isValidObjectId(eventId) || !memberId) return null;
  const statuses = allowInvited ? ACTIVE_PARTICIPANT_STATUSES : WORKSPACE_ACCESS_STATUSES;
  return EventMembership.findOne({
    eventId,
    memberId,
    status: { $in: statuses },
  }).lean();
}

export interface EventProgressBreakdown {
  overallProgress: number;
  taskProgress: number;
  milestoneProgress: number;
  checklistProgress: number;
  totalTasks: number;
  completedTasks: number;
  inReviewTasks: number;
  blockedTasks: number;
  overdueTasks: number;
  totalHoursLogged: number;
  memberBreakdown: {
    memberId: string;
    memberName: string;
    role: string;
    assignedCount: number;
    completedCount: number;
    inProgressCount: number;
    hoursLogged: number;
    completionPct: number;
  }[];
}

export function computeEventProgressBreakdown(
  event: Partial<IEvent>,
  tasks: Partial<IEventTask>[],
  memberships: Partial<IEventMembership>[]
): EventProgressBreakdown {
  const activeTasks = tasks.filter((t) => t.status !== "Cancelled");
  const now = Date.now();

  let weightedSum = 0;
  let totalWeight = 0;
  let completedTasks = 0;
  let inReviewTasks = 0;
  let blockedTasks = 0;
  let overdueTasks = 0;
  let totalHoursLogged = 0;

  for (const t of activeTasks) {
    const w = Math.max(1, Number(t.weight || 1));
    const p = t.status === "Completed" ? 100 : Math.min(100, Math.max(0, Number(t.progress || 0)));
    weightedSum += w * p;
    totalWeight += w;

    if (t.status === "Completed") completedTasks++;
    if (t.status === "Under Review") inReviewTasks++;
    if (t.status === "Blocked") blockedTasks++;
    if (t.status !== "Completed" && t.dueDate && new Date(t.dueDate).getTime() < now) {
      overdueTasks++;
    }
    totalHoursLogged += Number(t.actualHours || 0);
  }

  const taskProgress = totalWeight > 0 ? Math.round(weightedSum / totalWeight) : 0;

  const milestones = event.milestones || [];
  let msWeighted = 0;
  let msTotalW = 0;
  for (const m of milestones) {
    const w = Math.max(1, Number(m.weight || 1));
    const val = m.status === "completed" ? 100 : m.status === "in_progress" ? 50 : 0;
    msWeighted += w * val;
    msTotalW += w;
  }
  const milestoneProgress = msTotalW > 0 ? Math.round(msWeighted / msTotalW) : 0;

  const checklist = event.registration?.checklist || [];
  const checklistDone = checklist.filter((c) => c.completed).length;
  const checklistProgress = checklist.length > 0 ? Math.round((checklistDone / checklist.length) * 100) : 0;

  let calculated = taskProgress;
  if (totalWeight > 0 && msTotalW > 0 && checklist.length > 0) {
    calculated = Math.round(taskProgress * 0.55 + milestoneProgress * 0.25 + checklistProgress * 0.2);
  } else if (totalWeight > 0 && checklist.length > 0) {
    calculated = Math.round(taskProgress * 0.75 + checklistProgress * 0.25);
  } else if (msTotalW > 0) {
    calculated = Math.round(milestoneProgress * 0.6 + checklistProgress * 0.4);
  } else if (checklist.length > 0) {
    calculated = checklistProgress;
  }

  const overallProgress =
    event.progressMode === "manual" && typeof event.manualProgressAdjustment === "number"
      ? Math.min(100, Math.max(0, event.manualProgressAdjustment))
      : calculated;

  const memberBreakdown = memberships
    .filter((m) => m.status !== "Removed" && m.status !== "Declined")
    .map((m) => {
      const mid = String(m.memberId);
      const mine = activeTasks.filter((t) => (t.assignedTo || []).includes(mid));
      const done = mine.filter((t) => t.status === "Completed").length;
      const inProg = mine.filter((t) => t.status === "In Progress" || t.status === "Under Review").length;
      const hours = activeTasks.reduce((acc, t) => {
        const logSum = (t.workLogs || [])
          .filter((wl) => wl.memberId === mid)
          .reduce((s, wl) => s + Number(wl.hours || 0), 0);
        return acc + logSum;
      }, 0);
      return {
        memberId: mid,
        memberName: m.memberName || "Member",
        role: m.isTeamLeader ? `${m.role} (Leader)` : m.role || "Member",
        assignedCount: mine.length,
        completedCount: done,
        inProgressCount: inProg,
        hoursLogged: Math.round(hours * 10) / 10,
        completionPct: mine.length > 0 ? Math.round((done / mine.length) * 100) : 0,
      };
    });

  return {
    overallProgress,
    taskProgress,
    milestoneProgress,
    checklistProgress,
    totalTasks: activeTasks.length,
    completedTasks,
    inReviewTasks,
    blockedTasks,
    overdueTasks,
    totalHoursLogged: Math.round(totalHoursLogged * 10) / 10,
    memberBreakdown,
  };
}

export async function recalculateAndSaveEventProgress(eventId: string) {
  const [event, tasks, memberships] = await Promise.all([
    Event.findById(eventId),
    EventTask.find({ eventId }).lean(),
    EventMembership.find({ eventId }).lean(),
  ]);
  if (!event) return null;
  const breakdown = computeEventProgressBreakdown(event, tasks, memberships);
  event.calculatedProgress = breakdown.overallProgress;
  await event.save();
  return breakdown;
}

export async function recordEventActivity(params: {
  eventId: string;
  actorId: string;
  actorName: string;
  actorRole: "admin" | "team";
  activityType: string;
  message: string;
  visibility?: "team" | "internal_admin";
  relatedTaskId?: string;
}) {
  return EventCollaboration.create({
    eventId: params.eventId,
    kind: "activity",
    activityType: params.activityType,
    message: params.message,
    authorId: params.actorId,
    authorName: params.actorName,
    authorRole: params.actorRole,
    visibility: params.visibility || "team",
    relatedTaskId: params.relatedTaskId,
  }).catch(() => null);
}

export async function notifyEventParticipants(params: {
  eventId: string;
  memberIds?: string[];
  excludeMemberId?: string;
  type?: any;
  title: string;
  message: string;
  linkSuffix?: string;
  includeAdmins?: boolean;
}) {
  let targetIds = params.memberIds;
  if (!targetIds) {
    const active = await EventMembership.find({
      eventId: params.eventId,
      status: { $in: ACTIVE_PARTICIPANT_STATUSES },
    })
      .select("memberId")
      .lean();
    targetIds = active.map((a) => a.memberId);
  }
  const uniqueIds = Array.from(new Set(targetIds)).filter((id) => id && id !== params.excludeMemberId);

  await Promise.all([
    ...uniqueIds.map((memberId) =>
      sendPortalNotification({
        recipientType: "team",
        recipientId: memberId,
        type: params.type || "hackathon_update",
        title: params.title,
        message: params.message,
        link: `/team/events/${params.eventId}${params.linkSuffix || ""}`,
        entityType: "event",
        entityId: params.eventId,
      })
    ),
    ...(params.includeAdmins
      ? [
          sendPortalNotification({
            recipientType: "admin",
            type: params.type || "hackathon_update",
            title: params.title,
            message: params.message,
            link: `/admin/events/${params.eventId}${params.linkSuffix || ""}`,
            entityType: "event",
            entityId: params.eventId,
          }),
        ]
      : []),
  ]);
}
