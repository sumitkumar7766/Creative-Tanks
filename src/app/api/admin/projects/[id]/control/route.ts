import { NextRequest, NextResponse } from "next/server";
import { Types } from "mongoose";
import { requireAdminApi } from "@/lib/auth";
import { connectToDatabase, isDbConnected } from "@/lib/mongodb";
import { Project } from "@/models/Project";
import { Client } from "@/models/Client";
import { TeamMember } from "@/models/TeamMember";
import { Milestone } from "@/models/Milestone";
import { Task } from "@/models/Task";
import { DailyProgressReport } from "@/models/DailyProgressReport";
import { ClientFeedback } from "@/models/ClientFeedback";
import { ChangeRequest } from "@/models/ChangeRequest";
import { ProjectRisk } from "@/models/ProjectRisk";
import { ProjectFile } from "@/models/ProjectFile";
import { ProjectActivity } from "@/models/ProjectActivity";
import { recalculateProjectProgress, recordProjectActivity, sendPortalNotification } from "@/lib/project-progress";
import { sanitizeProjectForClient } from "@/lib/portal-access";
import { sanitizeInput } from "@/lib/rate-limit";

export async function GET(req: NextRequest, context: { params: Promise<{ id: string }> }) {
  const auth = await requireAdminApi(req, "view");
  if ("errorResponse" in auth) return auth.errorResponse;

  const { id } = await context.params;
  if (!Types.ObjectId.isValid(id)) {
    return NextResponse.json({ success: false, error: "Invalid project ID" }, { status: 400 });
  }

  try {
    const db = await connectToDatabase();
    if (!db || !isDbConnected()) {
      return NextResponse.json({ success: false, error: "Database unavailable" }, { status: 503 });
    }

    const project = await Project.findById(id).lean();
    if (!project) {
      return NextResponse.json({ success: false, error: "Project not found" }, { status: 404 });
    }

    const [
      clients,
      teamMembers,
      milestones,
      tasks,
      dailyReports,
      feedback,
      changeRequests,
      risks,
      files,
      activities,
      allActiveTasks,
    ] = await Promise.all([
      Client.find({ status: { $ne: "archived" } }).select("name company email accountStatus").lean(),
      TeamMember.find().select("name designation avatar availabilityStatus maxActiveTasks").lean(),
      Milestone.find({ projectId: id }).sort({ sequence: 1 }).lean(),
      Task.find({ projectId: id }).sort({ dueDate: 1, createdAt: -1 }).lean(),
      DailyProgressReport.find({ projectId: id }).sort({ date: -1 }).lean(),
      ClientFeedback.find({ projectId: id }).sort({ createdAt: -1 }).lean(),
      ChangeRequest.find({ projectId: id }).sort({ createdAt: -1 }).lean(),
      ProjectRisk.find({ projectId: id }).sort({ createdAt: -1 }).lean(),
      ProjectFile.find({ projectId: id }).sort({ createdAt: -1 }).lean(),
      ProjectActivity.find({ projectId: id }).sort({ createdAt: -1 }).limit(100).lean(),
      Task.find({ status: { $ne: "Completed" } }).select("assignedTo").lean(),
    ]);

    const workloadMap: Record<string, number> = {};
    for (const t of allActiveTasks) {
      for (const mId of t.assignedTo || []) {
        workloadMap[mId] = (workloadMap[mId] || 0) + 1;
      }
    }

    const clientPreview = {
      project: sanitizeProjectForClient(project),
      milestones: milestones.filter((m: any) => m.clientVisible),
      tasks: tasks.filter((t: any) => t.clientVisible),
      updates: dailyReports.filter((r: any) => r.reviewStatus === "approved" && r.clientVisible),
      files: files.filter((f: any) => f.visibility === "client_visible"),
      activities: activities.filter((a: any) => a.visibility === "client_visible"),
    };

    return NextResponse.json({
      success: true,
      data: {
        project,
        clients,
        teamMembers: teamMembers.map((m: any) => ({
          ...m,
          activeTaskCount: workloadMap[m._id.toString()] || 0,
        })),
        milestones,
        tasks,
        dailyReports,
        feedback,
        changeRequests,
        risks,
        files,
        activities,
        clientPreview,
      },
    });
  } catch (err) {
    console.error("Control room GET error:", err);
    return NextResponse.json({ success: false, error: "Failed to load project control room" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest, context: { params: Promise<{ id: string }> }) {
  const auth = await requireAdminApi(req, "edit");
  if ("errorResponse" in auth) return auth.errorResponse;

  const { id } = await context.params;
  if (!Types.ObjectId.isValid(id)) {
    return NextResponse.json({ success: false, error: "Invalid project ID" }, { status: 400 });
  }

  try {
    const db = await connectToDatabase();
    if (!db || !isDbConnected()) {
      return NextResponse.json({ success: false, error: "Database unavailable" }, { status: 503 });
    }

    const body = sanitizeInput(await req.json());
    const project = await Project.findById(id);
    if (!project) {
      return NextResponse.json({ success: false, error: "Project not found" }, { status: 404 });
    }

    const prevStatus = project.agencyStatus;
    const prevClientId = project.clientId;

    if (body.clientId !== undefined) {
      project.clientId = body.clientId || undefined;
      if (body.clientId) {
        const cl = await Client.findById(body.clientId);
        if (cl) {
          project.clientName = cl.name;
          if (!cl.linkedProjects.includes(id)) {
            cl.linkedProjects.push(id);
            await cl.save();
          }
        }
      }
    }

    if (body.projectManagerId !== undefined) {
      project.projectManagerId = body.projectManagerId || undefined;
      if (body.projectManagerId) {
        const pm = await TeamMember.findById(body.projectManagerId).select("name").lean();
        project.projectManagerName = pm?.name || "";
      } else {
        project.projectManagerName = "";
      }
    }

    if (Array.isArray(body.teamAssignments)) {
      project.teamAssignments = body.teamAssignments;
      for (const a of body.teamAssignments) {
        await sendPortalNotification({
          recipientType: "team",
          recipientId: a.memberId,
          type: "project_assigned",
          title: `Assigned to Project: ${project.title}`,
          message: `Role: ${a.role} — ${a.responsibility || "Project team member"}`,
          link: `/team/projects/${id}`,
          entityType: "project",
          entityId: id,
        });
      }
    }

    if (body.agencyStatus) project.agencyStatus = body.agencyStatus;
    if (body.progressMode) project.progressMode = body.progressMode;
    if (typeof body.manualProgressAdjustment === "number") {
      project.manualProgressAdjustment = body.manualProgressAdjustment;
    }
    if (body.manualProgressReason !== undefined) {
      project.manualProgressReason = body.manualProgressReason;
    }
    if (body.clientBlockedNotice !== undefined) {
      project.clientBlockedNotice = body.clientBlockedNotice;
    }
    if (body.estimatedCompletionDate !== undefined) {
      project.estimatedCompletionDate = body.estimatedCompletionDate
        ? new Date(body.estimatedCompletionDate)
        : undefined;
    }
    if (typeof body.budgetPrivate === "number") {
      project.budgetPrivate = body.budgetPrivate;
    }
    if (typeof body.reviewEligible === "boolean") {
      project.reviewEligible = body.reviewEligible;
    }
    if (body.agencyStatus === "Delivered — Awaiting Client Review") {
      project.reviewEligible = true;
    }

    await project.save();
    await recalculateProjectProgress(id);

    if (body.agencyStatus && body.agencyStatus !== prevStatus) {
      await recordProjectActivity({
        projectId: id,
        actorId: auth.user.id,
        actorName: auth.user.name,
        actorRole: auth.user.role,
        eventType: "project_status_changed",
        title: `Project Status: ${body.agencyStatus}`,
        summary: `Updated from "${prevStatus}" to "${body.agencyStatus}"`,
        visibility: "client_visible",
      });
      if (project.clientId) {
        await sendPortalNotification({
          recipientType: "client",
          recipientId: project.clientId,
          type:
            body.agencyStatus === "Delivered — Awaiting Client Review"
              ? "project_delivered"
              : "project_update",
          title:
            body.agencyStatus === "Delivered — Awaiting Client Review"
              ? `Project Ready for Review: ${project.title}`
              : `Project Status Updated: ${project.title}`,
          message: `Current stage: ${body.agencyStatus}`,
          link: `/client/projects/${id}`,
          entityType: "project",
          entityId: id,
        });
      }
    }

    if (project.clientId && project.clientId !== prevClientId) {
      await sendPortalNotification({
        recipientType: "client",
        recipientId: project.clientId,
        type: "project_update",
        title: `Project Linked: ${project.title}`,
        message: `You can now track live milestones and deliverables in your Client Portal.`,
        link: `/client/projects/${id}`,
        entityType: "project",
        entityId: id,
      });
    }

    const refreshed = await Project.findById(id).lean();
    return NextResponse.json({ success: true, data: refreshed });
  } catch (err) {
    console.error("Control room PATCH error:", err);
    return NextResponse.json({ success: false, error: "Failed to update project settings" }, { status: 500 });
  }
}
