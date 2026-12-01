import { NextRequest, NextResponse } from "next/server";
import { requireClientApi } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { assertClientProjectAccess, sanitizeProjectForClient } from "@/lib/portal-access";
import { Milestone } from "@/models/Milestone";
import { Task } from "@/models/Task";
import { DailyProgressReport } from "@/models/DailyProgressReport";
import { ProjectFile } from "@/models/ProjectFile";
import { ProjectActivity } from "@/models/ProjectActivity";
import { ClientFeedback } from "@/models/ClientFeedback";
import { ChangeRequest } from "@/models/ChangeRequest";
import { ProjectRisk } from "@/models/ProjectRisk";
import { Testimonial } from "@/models/Testimonial";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ projectId: string }> }
) {
  const auth = await requireClientApi(req);
  if ("errorResponse" in auth) return auth.errorResponse;

  const { projectId } = await context.params;
  await connectToDatabase();

  const access = await assertClientProjectAccess(auth.client.id, projectId);
  if ("errorResponse" in access) return access.errorResponse;

  const [milestones, tasks, updates, files, activities, feedback, changeRequests, risks, existingReview] =
    await Promise.all([
      Milestone.find({ projectId, clientVisible: true }).sort({ sequence: 1 }).lean(),
      Task.find({ projectId, clientVisible: true })
        .select("title description priority status progress dueDate checklist")
        .sort({ dueDate: 1 })
        .lean(),
      DailyProgressReport.find({
        projectId,
        reviewStatus: "approved",
        clientVisible: true,
      })
        .select("workedOn completedWork progressPercent date attachments")
        .sort({ date: -1 })
        .lean(),
      ProjectFile.find({ projectId, visibility: "client_visible" })
        .select("name fileType url category version description createdAt uploadedByName")
        .sort({ createdAt: -1 })
        .lean(),
      ProjectActivity.find({ projectId, visibility: "client_visible" })
        .select("title summary eventType status actorName createdAt attachment")
        .sort({ createdAt: -1 })
        .lean(),
      ClientFeedback.find({ projectId, clientId: auth.client.id }).sort({ createdAt: -1 }).lean(),
      ChangeRequest.find({ projectId, requestedBy: auth.client.id }).sort({ createdAt: -1 }).lean(),
      ProjectRisk.find({ projectId, visibility: "client_visible" }).sort({ createdAt: -1 }).lean(),
      Testimonial.findOne({ projectId, clientId: auth.client.id }).lean(),
    ]);

  return NextResponse.json({
    success: true,
    data: {
      project: sanitizeProjectForClient(access.project),
      milestones,
      tasks,
      updates,
      files,
      activities,
      feedback,
      changeRequests,
      risks,
      existingReview,
    },
  });
}
