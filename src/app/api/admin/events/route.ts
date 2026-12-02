import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { Event } from "@/models/Event";
import { EventMembership } from "@/models/EventMembership";
import { EventTask } from "@/models/EventTask";
import { TeamMember } from "@/models/TeamMember";
import { Project } from "@/models/Project";
import { recordEventActivity } from "@/lib/event-access";
import { logActivity } from "@/lib/activity";
import { sanitizeInput, escapeRegex } from "@/lib/rate-limit";

function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export async function GET(req: NextRequest) {
  const auth = await requireAdminApi(req, "view");
  if ("errorResponse" in auth) return auth.errorResponse;

  await connectToDatabase();
  const { searchParams } = new URL(req.url);
  const statusFilter = searchParams.get("status") || "all";
  const categoryFilter = searchParams.get("category") || "all";
  const yearFilter = searchParams.get("year") || "all";
  const archivedOnly = searchParams.get("archived") === "true";
  const search = (searchParams.get("search") || "").trim();

  const query: Record<string, any> = {};
  if (archivedOnly) {
    query.isArchived = true;
  } else if (statusFilter !== "archived") {
    query.isArchived = { $ne: true };
  }

  if (statusFilter !== "all" && statusFilter !== "archived") {
    query.status = statusFilter;
  }
  if (categoryFilter !== "all") {
    query.category = categoryFilter;
  }
  if (yearFilter !== "all" && !Number.isNaN(Number(yearFilter))) {
    query.eventYear = Number(yearFilter);
  }

  if (search) {
    const rx = new RegExp(escapeRegex(search), "i");
    // Also support searching by participating team member name
    const matchingMemberships = await EventMembership.find({
      memberName: rx,
      status: { $ne: "Removed" },
    })
      .select("eventId")
      .lean();
    const matchedEventIds = matchingMemberships.map((m) => m.eventId);

    query.$or = [
      { name: rx },
      { organizer: rx },
      { city: rx },
      { venue: rx },
      { state: rx },
      { themes: rx },
      ...(matchedEventIds.length > 0 ? [{ _id: { $in: matchedEventIds } }] : []),
      ...(/^\d{4}$/.test(search) ? [{ eventYear: Number(search) }] : []),
    ];
  }

  const [events, allEvents, memberships, tasks, registeredMembers, agencyProjects] = await Promise.all([
    Event.find(query).sort({ startDate: 1, createdAt: -1 }).lean(),
    Event.find({}).select("status isArchived resultSummary submissionDeadline calculatedProgress category eventYear organizer").lean(),
    EventMembership.find({ status: { $ne: "Removed" } }).lean(),
    EventTask.find({}).select("eventId status dueDate priority assignedTo").lean(),
    TeamMember.find({ accountStatus: { $nin: ["archived", "suspended"] } })
      .select("name email avatar designation skills username accountStatus")
      .sort({ name: 1 })
      .lean(),
    Project.find({}).select("title slug category status agencyStatus").sort({ createdAt: -1 }).lean(),
  ]);

  const now = Date.now();
  const soon = now + 7 * 24 * 60 * 60 * 1000;

  // Enrich each event with team summary + task summary
  const enriched = events.map((ev: any) => {
    const eid = ev._id.toString();
    const evMembers = memberships.filter((m) => m.eventId === eid && m.status !== "Declined");
    const leader = evMembers.find((m) => m.isTeamLeader);
    const evTasks = tasks.filter((t) => t.eventId === eid && t.status !== "Cancelled");
    const pendingTasks = evTasks.filter((t) => t.status !== "Completed").length;
    const overdueTasks = evTasks.filter(
      (t) => t.status !== "Completed" && t.dueDate && new Date(t.dueDate).getTime() < now
    ).length;

    return {
      ...ev,
      teamCount: evMembers.length,
      teamLeaderName: leader?.memberName || "Unassigned",
      totalTasks: evTasks.length,
      pendingTasks,
      overdueTasks,
    };
  });

  // Compute KPIs across non-archived + archived totals
  const nonArchived = allEvents.filter((e) => !e.isArchived);
  const kpis = {
    totalEvents: nonArchived.length,
    upcomingEvents: nonArchived.filter((e) => e.status === "upcoming").length,
    ongoingEvents: nonArchived.filter((e) => e.status === "ongoing").length,
    completedEvents: allEvents.filter((e) => e.status === "completed").length,
    cancelledEvents: allEvents.filter((e) => e.status === "cancelled").length,
    archivedEvents: allEvents.filter((e) => e.isArchived).length,
    totalParticipations: memberships.filter((m) => ["Accepted", "Active", "Completed"].includes(m.status)).length,
    totalWinners: allEvents.filter((e) =>
      ["Winner", "First Place", "Second Place", "Third Place", "Runner-up"].includes(
        e.resultSummary?.resultStatus || ""
      )
    ).length,
    totalFinalists: allEvents.filter((e) => e.resultSummary?.resultStatus === "Finalist").length,
    attentionRequired: nonArchived.filter((e) => {
      const eid = e._id.toString();
      const hasOverdue = tasks.some(
        (t) => t.eventId === eid && t.status !== "Completed" && t.dueDate && new Date(t.dueDate).getTime() < now
      );
      const deadlineSoon =
        e.submissionDeadline &&
        new Date(e.submissionDeadline).getTime() >= now &&
        new Date(e.submissionDeadline).getTime() <= soon;
      return hasOverdue || deadlineSoon || e.priority === "Critical";
    }).length,
  };

  return NextResponse.json({
    success: true,
    data: {
      events: enriched,
      kpis,
      registeredMembers,
      agencyProjects,
    },
  });
}

export async function POST(req: NextRequest) {
  const auth = await requireAdminApi(req, "create");
  if ("errorResponse" in auth) return auth.errorResponse;

  await connectToDatabase();
  const body = sanitizeInput(await req.json());

  if (!body.name || !body.organizer) {
    return NextResponse.json(
      { success: false, error: "Event name and organizer are required." },
      { status: 400 }
    );
  }

  let slug = slugify(body.slug || body.name);
  const existingSlug = await Event.findOne({ slug }).lean();
  if (existingSlug) {
    slug = `${slug}-${Date.now().toString(36).slice(-4)}`;
  }

  const event = await Event.create({
    ...body,
    slug,
    eventYear: Number(body.eventYear) || new Date().getFullYear(),
    teamSizeLimit: Number(body.teamSizeLimit) || 5,
    createdById: auth.user.id,
    createdByName: auth.user.name,
  });

  await Promise.all([
    recordEventActivity({
      eventId: event._id.toString(),
      actorId: auth.user.id,
      actorName: auth.user.name,
      actorRole: "admin",
      activityType: "event_created",
      message: `${auth.user.name} created event "${event.name}" (${event.category}).`,
    }),
    logActivity({
      user: { id: auth.user.id, email: auth.user.email, role: auth.user.role },
      action: "event_created",
      entityType: "event",
      entityId: event._id.toString(),
      details: `Created event "${event.name}" (${event.organizer})`,
    }),
  ]);

  return NextResponse.json({ success: true, data: event }, { status: 201 });
}
