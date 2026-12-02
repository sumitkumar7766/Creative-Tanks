import { NextRequest, NextResponse } from "next/server";
import { Types } from "mongoose";
import { requireAdminApi } from "@/lib/auth";
import { connectToDatabase, isDbConnected } from "@/lib/mongodb";
import { DailyProgressReport } from "@/models/DailyProgressReport";
import { Project } from "@/models/Project";
import { recordProjectActivity, sendPortalNotification } from "@/lib/project-progress";
import { sanitizeInput } from "@/lib/rate-limit";

export async function PATCH(req: NextRequest, context: { params: Promise<{ id: string }> }) {
  const auth = await requireAdminApi(req, "edit");
  if ("errorResponse" in auth) return auth.errorResponse;

  const { id } = await context.params;
  if (!Types.ObjectId.isValid(id)) {
    return NextResponse.json({ success: false, error: "Invalid report ID" }, { status: 400 });
  }

  try {
    const db = await connectToDatabase();
    if (!db || !isDbConnected()) {
      return NextResponse.json({ success: false, error: "Database unavailable" }, { status: 503 });
    }
    const body = sanitizeInput(await req.json());
    const report = await DailyProgressReport.findById(id);
    if (!report) return NextResponse.json({ success: false, error: "Report not found" }, { status: 404 });

    if (body.reviewStatus) report.reviewStatus = body.reviewStatus;
    if (typeof body.clientVisible === "boolean") {
      report.clientVisible = body.clientVisible;
      report.visibility = body.clientVisible ? "client_visible" : "internal";
    }
    if (body.reviewNote !== undefined) report.reviewNote = body.reviewNote;
    report.reviewedBy = auth.user.name;
    report.reviewedAt = new Date();
    await report.save();

    await sendPortalNotification({
      recipientType: "team",
      recipientId: report.memberId,
      type: "task_updated",
      title: `Daily Report ${report.reviewStatus === "approved" ? "Approved" : "Revision Requested"}`,
      message: report.reviewNote || `Admin updated your report on ${report.projectTitle || "project"}`,
      link: `/team/projects/${report.projectId}`,
      entityType: "daily_report",
      entityId: report._id.toString(),
    });

    if (report.reviewStatus === "approved" && report.clientVisible) {
      const project = await Project.findById(report.projectId).select("title clientId").lean();
      await recordProjectActivity({
        projectId: report.projectId,
        actorId: auth.user.id,
        actorName: report.memberName,
        actorRole: "team",
        eventType: "progress_update_published",
        title: `Progress Update (${report.progressPercent}%)`,
        summary: report.completedWork || report.workedOn,
        visibility: "client_visible",
      });
      if (project?.clientId) {
        await sendPortalNotification({
          recipientType: "client",
          recipientId: project.clientId,
          type: "project_update",
          title: `New Progress Update on ${project.title}`,
          message: report.completedWork || report.workedOn,
          link: `/client/projects/${report.projectId}/updates`,
          entityType: "project",
          entityId: report.projectId,
        });
      }
    }

    return NextResponse.json({ success: true, data: report });
  } catch {
    return NextResponse.json({ success: false, error: "Failed to review report" }, { status: 500 });
  }
}
