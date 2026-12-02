import { NextRequest, NextResponse } from "next/server";
import { requireTeamApi } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { Event } from "@/models/Event";
import { EventMembership } from "@/models/EventMembership";
import { EventTask } from "@/models/EventTask";
import { ACTIVE_PARTICIPANT_STATUSES } from "@/lib/event-access";
import { escapeRegex } from "@/lib/rate-limit";

export async function GET(req: NextRequest) {
  const auth = await requireTeamApi(req);
  if ("errorResponse" in auth) return auth.errorResponse;

  await connectToDatabase();
  const memberId = auth.member.id;
  const { searchParams } = new URL(req.url);
  const archivedOnly = searchParams.get("archived") === "true";
  const categoryFilter = searchParams.get("category") || "all";
  const yearFilter = searchParams.get("year") || "all";
  const search = (searchParams.get("search") || "").trim();

  const myMemberships = await EventMembership.find({
    memberId,
    status: { $in: ACTIVE_PARTICIPANT_STATUSES },
  }).lean();

  const eventIds = myMemberships.map((m) => m.eventId);
  if (eventIds.length === 0) {
    return NextResponse.json({
      success: true,
      data: {
        events: [],
        invitations: [],
        stats: { activeCount: 0, upcomingCount: 0, completedCount: 0, archivedCount: 0, pendingTasks: 0 },
      },
    });
  }

  const query: Record<string, any> = {
    _id: { $in: eventIds },
    isPublishedToParticipants: true,
  };
  if (archivedOnly) {
    query.isArchived = true;
  }
  if (categoryFilter !== "all") query.category = categoryFilter;
  if (yearFilter !== "all" && !Number.isNaN(Number(yearFilter))) {
    query.eventYear = Number(yearFilter);
  }
  if (search) {
    const rx = new RegExp(escapeRegex(search), "i");
    query.$or = [{ name: rx }, { organizer: rx }, { city: rx }, { themes: rx }];
  }

  const [events, allEventMemberships, myTasks] = await Promise.all([
    Event.find(query)
      .select("-internalNotes -registration.organizerCommunication")
      .sort({ startDate: 1, createdAt: -1 })
      .lean(),
    EventMembership.find({ eventId: { $in: eventIds }, status: { $ne: "Removed" } })
      .select("eventId memberName isTeamLeader status")
      .lean(),
    EventTask.find({ eventId: { $in: eventIds }, assignedTo: memberId, status: { $ne: "Cancelled" } })
      .select("eventId status dueDate")
      .lean(),
  ]);

  const enriched = events.map((ev: any) => {
    const eid = ev._id.toString();
    const myMem = myMemberships.find((m) => m.eventId === eid);
    const evMembers = allEventMemberships.filter((m) => m.eventId === eid && m.status !== "Declined");
    const leader = evMembers.find((m) => m.isTeamLeader);
    const evMyTasks = myTasks.filter((t) => t.eventId === eid);
    const pendingTasks = evMyTasks.filter((t) => t.status !== "Completed").length;

    return {
      ...ev,
      myMembership: myMem,
      myRole: myMem?.isTeamLeader ? `${myMem.role} (Team Leader)` : myMem?.role || "Participant",
      teamLeaderName: leader?.memberName || "Unassigned",
      teamCount: evMembers.length,
      myPendingTasks: pendingTasks,
    };
  });

  const invitations = enriched.filter((e) => e.myMembership?.status === "Invited");
  const visibleEvents = enriched.filter((e) => e.myMembership?.status !== "Invited");

  const stats = {
    activeCount: visibleEvents.filter((e) => !e.isArchived && e.status === "ongoing").length,
    upcomingCount: visibleEvents.filter((e) => !e.isArchived && e.status === "upcoming").length,
    completedCount: visibleEvents.filter((e) => e.status === "completed").length,
    archivedCount: visibleEvents.filter((e) => e.isArchived).length,
    pendingTasks: myTasks.filter((t) => t.status !== "Completed").length,
  };

  return NextResponse.json({
    success: true,
    data: {
      events: visibleEvents,
      invitations,
      stats,
    },
  });
}
