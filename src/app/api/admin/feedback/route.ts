import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { ClientFeedback } from "@/models/ClientFeedback";
import { Task } from "@/models/Task";
import { Project } from "@/models/Project";
import { recalculateProjectProgress, recordProjectActivity, sendPortalNotification } from "@/lib/project-progress";
import { sanitizeInput } from "@/lib/rate-limit";

export async function PATCH(req: NextRequest) {
  const auth = await requireAdminApi(req, "edit");
  if ("errorResponse" in auth) return auth.errorResponse;

  try {
    await connectToDatabase();
    const body = sanitizeInput(await req.json());
    const fb = await ClientFeedback.findById(body.id);
    if (!fb) return NextResponse.json({ success: false, error: "Feedback not found" }, { status: 404 });

    if (body.status) fb.status = body.status;
    if (body.replyMessage) {
      fb.replies.push({
        authorId: auth.user.id,
        authorName: auth.user.name,
        authorRole: "admin",
        message: String(body.replyMessage),
        createdAt: new Date(),
      });
    }

    if (body.convertToTask) {
      const project = await Project.findById(fb.projectId).select("title").lean();
      const createdTask = await Task.create({
        title: `Client Feedback: ${fb.feedbackType}`,
        description: fb.message,
        projectId: fb.projectId,
        projectTitle: project?.title || "",
        assignedBy: auth.user.id,
        assignedByName: auth.user.name,
        priority: "High",
        status: "Assigned",
        visibility: "client_visible",
        clientVisible: true,
      });
      fb.status = "converted_to_task";
      fb.convertedTaskId = createdTask._id.toString();
      await recalculateProjectProgress(fb.projectId);
    }

    await fb.save();

    await recordProjectActivity({
      projectId: fb.projectId,
      actorId: auth.user.id,
      actorName: auth.user.name,
      actorRole: auth.user.role,
      eventType: "feedback_response",
      title: `Feedback Update: ${fb.feedbackType}`,
      summary: body.replyMessage ? body.replyMessage : `Marked as ${fb.status}`,
      visibility: "client_visible",
    });

    await sendPortalNotification({
      recipientType: "client",
      recipientId: fb.clientId,
      type: "feedback_received",
      title: `Response on your ${fb.feedbackType}`,
      message: body.replyMessage || `Status changed to ${fb.status}`,
      link: `/client/projects/${fb.projectId}/feedback`,
      entityType: "feedback",
      entityId: fb._id.toString(),
    });

    return NextResponse.json({ success: true, data: fb });
  } catch {
    return NextResponse.json({ success: false, error: "Failed to process feedback" }, { status: 500 });
  }
}
