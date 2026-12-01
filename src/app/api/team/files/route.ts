import { NextRequest, NextResponse } from "next/server";
import { requireTeamApi } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { assertTeamProjectAccess } from "@/lib/portal-access";
import { ProjectFile } from "@/models/ProjectFile";
import { sanitizeInput } from "@/lib/rate-limit";

export async function POST(req: NextRequest) {
  const auth = await requireTeamApi(req);
  if ("errorResponse" in auth) return auth.errorResponse;

  await connectToDatabase();
  const body = sanitizeInput(await req.json());
  if (!body.projectId || !body.name || !body.url) {
    return NextResponse.json({ success: false, error: "projectId, name, and url required" }, { status: 400 });
  }
  const access = await assertTeamProjectAccess(auth.member.id, body.projectId);
  if ("errorResponse" in access) return access.errorResponse;

  // Team uploads default to internal until Admin makes client_visible
  const created = await ProjectFile.create({
    name: body.name,
    fileType: body.fileType || "document",
    url: body.url,
    projectId: body.projectId,
    category: body.category || "Development",
    uploadedBy: auth.member.id,
    uploadedByName: auth.member.name,
    uploadedByRole: "team",
    visibility: "internal",
    version: body.version || "v1.0",
    description: body.description || "",
  });

  return NextResponse.json({ success: true, data: created }, { status: 201 });
}
