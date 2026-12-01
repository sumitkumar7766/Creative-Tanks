import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import { connectToDatabase, isDbConnected } from "@/lib/mongodb";
import { Task } from "@/models/Task";
import { Project } from "@/models/Project";
import { TeamMember } from "@/models/TeamMember";
import { recalculateProjectProgress, recordProjectActivity, sendPortalNotification } from "@/lib/project-progress";
import { logActivity } from "@/lib/activity";
import { sanitizeInput, getClientIp } from "@/lib/rate-limit";

export async function GET(req: NextRequest) {
  const auth = await requireAdminApi(req, "view");
  if ("errorResponse" in auth) return auth.errorResponse;

  try {
    const db = await connectToDatabase();
    if (!db || !isDbConnected()) {
      return NextResponse.json({ success: false, error: "Database unavailable" }, { status: 503 });
    }

    const { searchParams } = new URL(req.url);
    const projectId = searchParams.get("projectId");
    const status = searchParams.get("status");
    const memberId = searchParams.get("memberId");

    const filter: Record<string, any> = {};
    if (projectId && projectId !== "all") filter.projectId = projectId;
    if (status && status !== "all") filter.status = status;
    if (memberId && memberId !== "all") filter.assignedTo = memberId;

    const [tasks, projects, members] = await Promise.all([
      Task.find(filter).sort({ dueDate: 1, createdAt: -1 }).lean(),
      Project.find().select("title slug agencyStatus").lean(),
      TeamMember.find().select("name designation avatar availabilityStatus maxActiveTasks").lean(),
    ]);

    // Compute per-member active workload metrics accurately
    const allTasks = await Task.find({ status: { $ne: "Completed" } })
      .select("assignedTo dueDate status priority")
      .lean();
    const now = new Date();
    const workload = members.map((m: any) => {
      const id = m._id.toString();
      const memberTasks = allTasks.filter((t: any) => (t.assignedTo || []).includes(id));
      const overdueCount = memberTasks.filter((t: any) => t.dueDate && new Date(t.dueDate) < now).length;
      return {
        memberId: id,
        name: m.name,
        designation: m.designation,
        activeTasks: memberTasks.length,
        overdueTasks: overdueCount,
        maxActiveTasks: m.maxActiveTasks || 6,
        overloaded: memberTasks.length > (m.maxActiveTasks || 6),
        availabilityStatus: m.availabilityStatus || "available",
      };
    });

    return NextResponse.json({
      success: true,
      data: { tasks, projects, members, workload },
    });
  } catch (err) {
    console.error("Admin tasks GET error:", err);
    return NextResponse.json({ success: false, error: "Failed to load tasks" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const auth = await requireAdminApi(req, "create");
  if ("errorResponse" in auth) return auth.errorResponse;

  try {
    const db = await connectToDatabase();
    if (!db || !isDbConnected()) {
      return NextResponse.json({ success: false, error: "Database unavailable" }, { status: 503 });
    }

    const body = sanitizeInput(await req.json());
    if (!body.title || !body.projectId) {
      return NextResponse.json({ success: false, error: "Task title and projectId are required" }, { status: 400 });
    }

    const project = await Project.findById(body.projectId).select("title").lean();
    if (!project) {
      return NextResponse.json({ success: false, error: "Project not found" }, { status: 404 });
    }

    const assignedTo: string[] = Array.isArray(body.assignedTo) ? body.assignedTo : [];
    const members = assignedTo.length
      ? await TeamMember.find({ _id: { $in: assignedTo } }).select("name").lean()
      : [];

    const created = await Task.create({
      title: String(body.title).trim(),
      description: String(body.description || "").trim(),
      projectId: body.projectId,
      projectTitle: project.title,
      assignedTo,
      assignedNames: members.map((m: any) => m.name),
      assignedBy: auth.user.id,
      assignedByName: auth.user.name,
      priority: body.priority || "Normal",
      status: body.status || "Assigned",
      progress: Number(body.progress) || 0,
      startDate: body.startDate ? new Date(body.startDate) : undefined,
      dueDate: body.dueDate ? new Date(body.dueDate) : undefined,
      estimatedHours: body.estimatedHours ? Number(body.estimatedHours) : undefined,
      checklist: Array.isArray(body.checklist) ? body.checklist : [],
      visibility: body.clientVisible ? "client_visible" : body.visibility || "internal",
      clientVisible: Boolean(body.clientVisible),
      completionRequirements: body.completionRequirements || "",
    });

    await Promise.all([
      recalculateProjectProgress(body.projectId),
      recordProjectActivity({
        projectId: body.projectId,
        actorId: auth.user.id,
        actorName: auth.user.name,
        actorRole: auth.user.role,
        eventType: "task_created",
        title: `Task Assigned: ${created.title}`,
        summary: `${auth.user.name} created task "${created.title}" (${created.priority})`,
        visibility: created.clientVisible ? "client_visible" : "internal",
      }),
      ...assignedTo.map((mId) =>
        sendPortalNotification({
          recipientType: "team",
          recipientId: mId,
          type: "task_assigned",
          title: `New Task Assigned: ${created.title}`,
          message: `Project: ${project.title} • Priority: ${created.priority}`,
          link: `/team/tasks/${created._id}`,
          entityType: "task",
          entityId: created._id.toString(),
        })
      ),
      logActivity({
        user: auth.user,
        action: "task_created",
        entityType: "task",
        entityId: created._id.toString(),
        details: `Created task "${created.title}" on ${project.title}`,
        ip: getClientIp(req),
      }),
    ]);

    return NextResponse.json({ success: true, data: created }, { status: 201 });
  } catch (err) {
    console.error("Admin tasks POST error:", err);
    return NextResponse.json({ success: false, error: "Failed to create task" }, { status: 500 });
  }
}
