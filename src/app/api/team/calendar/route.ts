import { NextRequest, NextResponse } from "next/server";
import { requireTeamApi } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { Task } from "@/models/Task";
import { Project } from "@/models/Project";
import { Hackathon } from "@/models/Hackathon";
import { CalendarEvent } from "@/models/CalendarEvent";

export async function GET(req: NextRequest) {
  const auth = await requireTeamApi(req);
  if ("errorResponse" in auth) return auth.errorResponse;

  await connectToDatabase();
  const memberId = auth.member.id;

  const [tasks, projects, hackathons, customEvents] = await Promise.all([
    Task.find({ assignedTo: memberId, dueDate: { $exists: true } })
      .select("title projectTitle dueDate priority status")
      .lean(),
    Project.find({
      $or: [{ projectManagerId: memberId }, { "teamAssignments.memberId": memberId }],
      estimatedCompletionDate: { $exists: true },
    })
      .select("title estimatedCompletionDate agencyStatus")
      .lean(),
    Hackathon.find({
      $or: [{ "members.memberId": memberId }, { submittedByMemberId: memberId }],
      startDate: { $exists: true },
    })
      .select("name startDate location")
      .lean(),
    CalendarEvent.find({
      $or: [{ memberIds: memberId }, { visibility: "team" }],
    }).lean(),
  ]);

  const events = [
    ...tasks.map((t: any) => ({
      id: `task-${t._id}`,
      title: `Task Due: ${t.title}`,
      eventType: "task_deadline",
      date: t.dueDate,
      meta: `${t.projectTitle || ""} • ${t.priority}`,
    })),
    ...projects.map((p: any) => ({
      id: `proj-${p._id}`,
      title: `Project Target: ${p.title}`,
      eventType: "project_deadline",
      date: p.estimatedCompletionDate,
      meta: p.agencyStatus,
    })),
    ...hackathons.map((h: any) => ({
      id: `hack-${h._id}`,
      title: `Hackathon: ${h.name}`,
      eventType: "hackathon",
      date: h.startDate,
      meta: h.location,
    })),
    ...customEvents.map((e: any) => ({
      id: `ev-${e._id}`,
      title: e.title,
      eventType: e.eventType,
      date: e.startDate,
      meta: e.description || "",
    })),
  ].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  return NextResponse.json({ success: true, data: events });
}
