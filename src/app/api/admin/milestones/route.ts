import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import { connectToDatabase, isDbConnected } from "@/lib/mongodb";
import { Milestone } from "@/models/Milestone";
import { Project } from "@/models/Project";
import { recalculateProjectProgress, recordProjectActivity, sendPortalNotification } from "@/lib/project-progress";
import { sanitizeInput } from "@/lib/rate-limit";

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
    const filter = projectId ? { projectId } : {};
    const items = await Milestone.find(filter).sort({ sequence: 1, dueDate: 1 }).lean();
    return NextResponse.json({ success: true, data: items });
  } catch {
    return NextResponse.json({ success: false, error: "Failed to load milestones" }, { status: 500 });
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
    if (!body.projectId || !body.name) {
      return NextResponse.json({ success: false, error: "projectId and name are required" }, { status: 400 });
    }

    const project = await Project.findById(body.projectId).select("title clientId").lean();
    if (!project) {
      return NextResponse.json({ success: false, error: "Project not found" }, { status: 404 });
    }

    const count = await Milestone.countDocuments({ projectId: body.projectId });
    const created = await Milestone.create({
      projectId: body.projectId,
      name: String(body.name).trim(),
      description: String(body.description || "").trim(),
      sequence: Number(body.sequence) || count + 1,
      startDate: body.startDate ? new Date(body.startDate) : undefined,
      dueDate: body.dueDate ? new Date(body.dueDate) : undefined,
      weight: Number(body.weight) || 20,
      status: body.status || "Upcoming",
      responsibleTeam: Array.isArray(body.responsibleTeam) ? body.responsibleTeam : [],
      requiresClientApproval: Boolean(body.requiresClientApproval),
      clientVisible: body.clientVisible ?? true,
      notes: body.notes || "",
    });

    await recalculateProjectProgress(body.projectId);
    await recordProjectActivity({
      projectId: body.projectId,
      actorId: auth.user.id,
      actorName: auth.user.name,
      actorRole: auth.user.role,
      eventType: "milestone_created",
      title: `Milestone Added: ${created.name}`,
      summary: `Milestone "${created.name}" (${created.status})`,
      visibility: created.clientVisible ? "client_visible" : "internal",
    });

    if (project.clientId && created.clientVisible && created.status === "Awaiting Client Approval") {
      await sendPortalNotification({
        recipientType: "client",
        recipientId: project.clientId,
        type: "approval_requested",
        title: `Milestone Approval Requested: ${created.name}`,
        message: `Please review milestone "${created.name}" on ${project.title}.`,
        link: `/client/projects/${body.projectId}/milestones`,
        entityType: "milestone",
        entityId: created._id.toString(),
      });
    }

    return NextResponse.json({ success: true, data: created }, { status: 201 });
  } catch {
    return NextResponse.json({ success: false, error: "Failed to create milestone" }, { status: 500 });
  }
}
