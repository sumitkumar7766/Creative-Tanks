import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import { connectToDatabase, isDbConnected } from "@/lib/mongodb";
import { CalendarEvent } from "@/models/CalendarEvent";
import { Project } from "@/models/Project";
import { Milestone } from "@/models/Milestone";
import { Task } from "@/models/Task";
import { Hackathon } from "@/models/Hackathon";
import { Enquiry } from "@/models/Enquiry";
import { sanitizeInput } from "@/lib/rate-limit";

export async function GET(req: NextRequest) {
  const auth = await requireAdminApi(req, "view");
  if ("errorResponse" in auth) return auth.errorResponse;

  try {
    const db = await connectToDatabase();
    if (!db || !isDbConnected()) {
      return NextResponse.json({ success: false, error: "Database unavailable" }, { status: 503 });
    }

    const [customEvents, projects, milestones, tasks, hackathons, followUps] = await Promise.all([
      CalendarEvent.find().lean(),
      Project.find({ estimatedCompletionDate: { $exists: true } })
        .select("title estimatedCompletionDate agencyStatus")
        .lean(),
      Milestone.find({ dueDate: { $exists: true } }).select("name projectId dueDate status").lean(),
      Task.find({ dueDate: { $exists: true } })
        .select("title projectId projectTitle dueDate status priority assignedTo")
        .lean(),
      Hackathon.find({ startDate: { $exists: true } }).select("name startDate endDate location").lean(),
      Enquiry.find({ followUpDate: { $exists: true, $ne: null }, archived: { $ne: true } })
        .select("enquiryId name followUpDate")
        .lean(),
    ]);

    const unified = [
      ...customEvents.map((e: any) => ({
        id: e._id.toString(),
        title: e.title,
        eventType: e.eventType,
        date: e.startDate,
        projectId: e.projectId,
        memberIds: e.memberIds || [],
        custom: true,
      })),
      ...projects.map((p: any) => ({
        id: `proj-${p._id}`,
        title: `Project Deadline: ${p.title}`,
        eventType: "project_deadline",
        date: p.estimatedCompletionDate,
        projectId: p._id.toString(),
        meta: p.agencyStatus,
      })),
      ...milestones.map((m: any) => ({
        id: `ms-${m._id}`,
        title: `Milestone: ${m.name}`,
        eventType: "milestone",
        date: m.dueDate,
        projectId: m.projectId,
        meta: m.status,
      })),
      ...tasks.map((t: any) => ({
        id: `task-${t._id}`,
        title: `Task Due: ${t.title}`,
        eventType: "task_deadline",
        date: t.dueDate,
        projectId: t.projectId,
        memberIds: t.assignedTo || [],
        meta: `${t.priority} • ${t.status}`,
      })),
      ...hackathons.map((h: any) => ({
        id: `hack-${h._id}`,
        title: `Hackathon: ${h.name}`,
        eventType: "hackathon",
        date: h.startDate,
        meta: h.location,
      })),
      ...followUps.map((f: any) => ({
        id: `fu-${f._id}`,
        title: `Follow-up: ${f.name} (${f.enquiryId})`,
        eventType: "followup",
        date: f.followUpDate,
      })),
    ].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

    return NextResponse.json({ success: true, data: unified });
  } catch {
    return NextResponse.json({ success: false, error: "Failed to load calendar" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const auth = await requireAdminApi(req, "create");
  if ("errorResponse" in auth) return auth.errorResponse;

  try {
    await connectToDatabase();
    const body = sanitizeInput(await req.json());
    if (!body.title || !body.startDate) {
      return NextResponse.json({ success: false, error: "title and startDate required" }, { status: 400 });
    }
    const created = await CalendarEvent.create({
      title: body.title,
      description: body.description || "",
      eventType: body.eventType || "client_meeting",
      startDate: new Date(body.startDate),
      endDate: body.endDate ? new Date(body.endDate) : undefined,
      projectId: body.projectId || undefined,
      memberIds: Array.isArray(body.memberIds) ? body.memberIds : [],
      createdBy: auth.user.id,
      visibility: body.visibility || "team",
    });
    return NextResponse.json({ success: true, data: created }, { status: 201 });
  } catch {
    return NextResponse.json({ success: false, error: "Failed to create event" }, { status: 500 });
  }
}
