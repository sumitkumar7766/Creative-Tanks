import { NextRequest, NextResponse } from "next/server";
import { requireTeamApi } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { Task } from "@/models/Task";
import { Project } from "@/models/Project";
import { DailyProgressReport } from "@/models/DailyProgressReport";
import { Notification } from "@/models/Notification";
import { TeamMember } from "@/models/TeamMember";
import { EventMembership } from "@/models/EventMembership";
import { Event } from "@/models/Event";
import { EventTask } from "@/models/EventTask";
import { sanitizeProjectForTeam } from "@/lib/portal-access";

export async function GET(req: NextRequest) {
  const auth = await requireTeamApi(req);
  if ("errorResponse" in auth) return auth.errorResponse;

  await connectToDatabase();
  const memberId = auth.member.id;
  const now = new Date();
  const endOfToday = new Date(now);
  endOfToday.setHours(23, 59, 59, 999);

  const [memberProfile, tasks, projects, recentReports, notifications, memberships] = await Promise.all([
    TeamMember.findById(memberId).select("availabilityStatus availabilityLabel maxActiveTasks").lean(),
    Task.find({ assignedTo: memberId }).sort({ dueDate: 1, createdAt: -1 }).lean(),
    Project.find({
      $or: [{ projectManagerId: memberId }, { "teamAssignments.memberId": memberId }],
    })
      .sort({ updatedAt: -1 })
      .lean(),
    DailyProgressReport.find({ memberId }).sort({ date: -1 }).limit(8).lean(),
    Notification.find({ recipientType: "team", recipientId: memberId })
      .sort({ createdAt: -1 })
      .limit(15)
      .lean(),
    EventMembership.find({
      memberId,
      status: { $in: ["Invited", "Accepted", "Active"] },
    })
      .select("eventId role status isTeamLeader isCoordinator invitedAt")
      .lean(),
  ]);

  const eventIds = memberships.map((m: any) => String(m.eventId));
  let publishedEvents: any[] = [];
  let eventTasks: any[] = [];

  if (eventIds.length > 0) {
    [publishedEvents, eventTasks] = await Promise.all([
      Event.find({
        _id: { $in: eventIds },
        isArchived: { $ne: true },
        isPublishedToParticipants: true,
        status: { $ne: "cancelled" },
      })
        .select("name category organizer startDate submissionDeadline status calculatedProgress")
        .sort({ startDate: 1, createdAt: -1 })
        .lean(),
      EventTask.find({
        eventId: { $in: eventIds },
        assignedTo: memberId,
        status: { $nin: ["Completed", "Cancelled"] },
      })
        .select("eventId title status priority progress dueDate")
        .sort({ dueDate: 1, createdAt: -1 })
        .limit(12)
        .lean(),
    ]);
  }

  const membershipByEvent = new Map<string, any>(
    memberships.map((m: any) => [String(m.eventId), m])
  );
  const eventNameById = new Map<string, string>(
    publishedEvents.map((e: any) => [String(e._id), String(e.name)])
  );

  const eventsWithRole = publishedEvents.map((ev: any) => {
    const id = String(ev._id);
    const mem = membershipByEvent.get(id);
    return {
      ...ev,
      myRole: mem?.role || "Participant",
      membershipStatus: mem?.status || "Active",
      pendingTasksCount: eventTasks.filter((t: any) => String(t.eventId) === id).length,
    };
  });

  const eventInvitations = eventsWithRole.filter((e: any) => e.membershipStatus === "Invited");
  const activeEvents = eventsWithRole.filter((e: any) => e.membershipStatus !== "Invited");
  const enrichedEventTasks = eventTasks.map((t: any) => ({
    ...t,
    eventName: eventNameById.get(String(t.eventId)) || "Event",
  }));

  const todaysTasks = tasks.filter(
    (t: any) => t.status !== "Completed" && t.dueDate && new Date(t.dueDate) <= endOfToday
  );
  const pendingTasks = tasks.filter((t: any) => t.status !== "Completed");
  const completedTasks = tasks.filter((t: any) => t.status === "Completed");
  const overdueTasks = pendingTasks.filter((t: any) => t.dueDate && new Date(t.dueDate) < now);

  return NextResponse.json({
    success: true,
    data: {
      member: auth.member,
      summary: {
        todaysTasks: todaysTasks.length,
        pendingTasks: pendingTasks.length,
        completedTasks: completedTasks.length,
        overdueTasks: overdueTasks.length,
        activeProjects: projects.length,
        activeEvents: activeEvents.length,
        pendingEventTasks: enrichedEventTasks.length,
        maxActiveTasks: memberProfile?.maxActiveTasks || 6,
        availabilityStatus: memberProfile?.availabilityStatus || "available",
        availabilityLabel: memberProfile?.availabilityLabel || "Available",
      },
      tasks,
      projects: projects.map(sanitizeProjectForTeam),
      events: activeEvents,
      eventInvitations,
      eventTasks: enrichedEventTasks,
      recentReports,
      notifications,
      unreadNotificationsCount: notifications.filter((n: any) => !n.isRead).length,
    },
  });
}
