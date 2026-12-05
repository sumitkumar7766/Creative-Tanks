import { NextRequest, NextResponse } from "next/server";
import { requireTeamApi } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { Task } from "@/models/Task";
import { Project } from "@/models/Project";
import { Hackathon } from "@/models/Hackathon";
import { CalendarEvent } from "@/models/CalendarEvent";
import { EventMembership } from "@/models/EventMembership";
import { Event } from "@/models/Event";
import { EventTask } from "@/models/EventTask";

export interface TeamCalendarItem {
  id: string;
  title: string;
  date: string;
  type: "Task" | "Project" | "Hackathon" | "Event" | "Event Task" | "Schedule";
  badge: string;
  subtitle?: string;
  href?: string;
  completed?: boolean;
}

export async function GET(req: NextRequest) {
  const auth = await requireTeamApi(req);
  if ("errorResponse" in auth) return auth.errorResponse;

  await connectToDatabase();
  const memberId = auth.member.id;

  const [tasks, projects, hackathons, customEvents, memberships] = await Promise.all([
    Task.find({ assignedTo: memberId, dueDate: { $exists: true, $ne: null } })
      .select("title dueDate status projectTitle priority")
      .lean(),
    Project.find({
      $or: [{ projectManagerId: memberId }, { "teamAssignments.memberId": memberId }],
      targetDeliveryDate: { $exists: true, $ne: null },
    })
      .select("title targetDeliveryDate status")
      .lean(),
    Hackathon.find({
      $or: [{ submittedByMemberId: memberId }, { "members.memberId": memberId }],
      startDate: { $exists: true, $ne: null },
    })
      .select("name startDate organizer result")
      .lean(),
    CalendarEvent.find({
      visibility: { $ne: "admin_only" },
      $or: [{ memberIds: memberId }, { memberIds: { $size: 0 } }],
    }).lean(),
    EventMembership.find({
      memberId,
      status: { $in: ["Invited", "Accepted", "Active", "Completed"] },
    })
      .select("eventId status role")
      .lean(),
  ]);

  const activeEventIds = memberships.map((m: any) => String(m.eventId));
  let activeEvents: any[] = [];
  let eventTasks: any[] = [];

  if (activeEventIds.length > 0) {
    [activeEvents, eventTasks] = await Promise.all([
      Event.find({
        _id: { $in: activeEventIds },
        isArchived: { $ne: true },
        status: { $ne: "cancelled" },
      })
        .select("name category organizer startDate endDate registrationDeadline submissionDeadline status")
        .lean(),
      EventTask.find({
        eventId: { $in: activeEventIds },
        assignedTo: memberId,
        dueDate: { $exists: true, $ne: null },
        status: { $ne: "Cancelled" },
      })
        .select("eventId title dueDate status priority")
        .lean(),
    ]);
  }

  const eventNameById = new Map<string, string>(
    activeEvents.map((e: any) => [String(e._id), String(e.name)])
  );

  const calendarItems: TeamCalendarItem[] = [];

  for (const t of tasks as any[]) {
    calendarItems.push({
      id: `task-${t._id}`,
      title: t.title,
      date: new Date(t.dueDate).toISOString(),
      type: "Task",
      badge: `${t.status}${t.priority ? ` • ${t.priority}` : ""}`,
      subtitle: t.projectTitle || "Agency Task",
      href: `/team/tasks/${t._id}`,
      completed: t.status === "Completed",
    });
  }

  for (const p of projects as any[]) {
    calendarItems.push({
      id: `proj-${p._id}`,
      title: `${p.title} (Target Delivery)`,
      date: new Date(p.targetDeliveryDate).toISOString(),
      type: "Project",
      badge: p.status || "Active",
      subtitle: "Project Deadline",
      href: `/team/projects/${p._id}`,
      completed: p.status === "Completed",
    });
  }

  for (const h of hackathons as any[]) {
    calendarItems.push({
      id: `hack-${h._id}`,
      title: h.name,
      date: new Date(h.startDate).toISOString(),
      type: "Hackathon",
      badge: h.result || "Participation",
      subtitle: h.organizer,
      href: "/team/hackathons",
    });
  }

  for (const ev of activeEvents as any[]) {
    const id = String(ev._id);
    if (ev.registrationDeadline) {
      calendarItems.push({
        id: `ev-reg-${id}`,
        title: `Registration Deadline: ${ev.name}`,
        date: new Date(ev.registrationDeadline).toISOString(),
        type: "Event",
        badge: ev.category || "Event",
        subtitle: ev.organizer,
        href: `/team/events/${id}`,
      });
    }
    if (ev.startDate) {
      calendarItems.push({
        id: `ev-start-${id}`,
        title: `${ev.name} Starts`,
        date: new Date(ev.startDate).toISOString(),
        type: "Event",
        badge: ev.status || "Event",
        subtitle: ev.organizer,
        href: `/team/events/${id}`,
        completed: ev.status === "completed",
      });
    }
    if (ev.submissionDeadline) {
      calendarItems.push({
        id: `ev-sub-${id}`,
        title: `Submission Deadline: ${ev.name}`,
        date: new Date(ev.submissionDeadline).toISOString(),
        type: "Event",
        badge: "Submission",
        subtitle: ev.organizer,
        href: `/team/events/${id}`,
        completed: ev.status === "completed",
      });
    }
  }

  for (const et of eventTasks as any[]) {
    calendarItems.push({
      id: `evtask-${et._id}`,
      title: et.title,
      date: new Date(et.dueDate).toISOString(),
      type: "Event Task",
      badge: `${et.status}${et.priority ? ` • ${et.priority}` : ""}`,
      subtitle: eventNameById.get(String(et.eventId)) || "Event Task",
      href: `/team/events/${et.eventId}`,
      completed: et.status === "Completed",
    });
  }

  for (const c of customEvents as any[]) {
    calendarItems.push({
      id: `cal-${c._id}`,
      title: c.title,
      date: new Date(c.startDate).toISOString(),
      type: "Schedule",
      badge: String(c.eventType || "Schedule").replace(/_/g, " "),
      subtitle: c.description || undefined,
      href: c.projectId ? `/team/projects/${c.projectId}` : undefined,
    });
  }

  calendarItems.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  return NextResponse.json({ success: true, data: calendarItems });
}
