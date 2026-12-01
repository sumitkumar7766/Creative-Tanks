import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { ProjectFile } from "@/models/ProjectFile";
import { Project } from "@/models/Project";
import { recordProjectActivity, sendPortalNotification } from "@/lib/project-progress";
import { sanitizeInput } from "@/lib/rate-limit";

export async function POST(req: NextRequest) {
  const auth = await requireAdminApi(req, "create");
  if ("errorResponse" in auth) return auth.errorResponse;

  try {
    await connectToDatabase();
    const body = sanitizeInput(await req.json());
    if (!body.projectId || !body.name || !body.url) {
      return NextResponse.json({ success: false, error: "projectId, name and url required" }, { status: 400 });
    }
    const created = await ProjectFile.create({
      name: body.name,
      fileType: body.fileType || "document",
      url: body.url,
      projectId: body.projectId,
      category: body.category || "Deliverables",
      uploadedBy: auth.user.id,
      uploadedByName: auth.user.name,
      uploadedByRole: "admin",
      visibility: body.visibility || "internal",
      version: body.version || "v1.0",
      description: body.description || "",
    });

    if (created.visibility === "client_visible") {
      const project = await Project.findById(body.projectId).select("title clientId").lean();
      await recordProjectActivity({
        projectId: body.projectId,
        actorId: auth.user.id,
        actorName: auth.user.name,
        actorRole: auth.user.role,
        eventType: "file_uploaded",
        title: `Deliverable Uploaded: ${created.name}`,
        summary: `${created.category} (${created.version})`,
        attachment: created.url,
        visibility: "client_visible",
      });
      if (project?.clientId) {
        await sendPortalNotification({
          recipientType: "client",
          recipientId: project.clientId,
          type: "project_update",
          title: `New File Available: ${created.name}`,
          message: `${project.title} • ${created.category}`,
          link: `/client/projects/${body.projectId}/files`,
          entityType: "file",
          entityId: created._id.toString(),
        });
      }
    }

    return NextResponse.json({ success: true, data: created }, { status: 201 });
  } catch {
    return NextResponse.json({ success: false, error: "Failed to save file" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const auth = await requireAdminApi(req, "delete");
  if ("errorResponse" in auth) return auth.errorResponse;

  try {
    await connectToDatabase();
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) return NextResponse.json({ success: false, error: "Missing file id" }, { status: 400 });
    await ProjectFile.findByIdAndDelete(id);
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ success: false, error: "Failed to delete file" }, { status: 500 });
  }
}
