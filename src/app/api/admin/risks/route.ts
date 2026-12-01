import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { ProjectRisk } from "@/models/ProjectRisk";
import { sanitizeInput } from "@/lib/rate-limit";

export async function POST(req: NextRequest) {
  const auth = await requireAdminApi(req, "create");
  if ("errorResponse" in auth) return auth.errorResponse;

  try {
    await connectToDatabase();
    const body = sanitizeInput(await req.json());
    if (!body.projectId || !body.title) {
      return NextResponse.json({ success: false, error: "projectId and title required" }, { status: 400 });
    }
    const created = await ProjectRisk.create({
      ...body,
      ownerName: body.ownerName || auth.user.name,
    });
    return NextResponse.json({ success: true, data: created }, { status: 201 });
  } catch {
    return NextResponse.json({ success: false, error: "Failed to create risk" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  const auth = await requireAdminApi(req, "edit");
  if ("errorResponse" in auth) return auth.errorResponse;

  try {
    await connectToDatabase();
    const body = sanitizeInput(await req.json());
    if (!body.id) return NextResponse.json({ success: false, error: "Missing risk id" }, { status: 400 });
    const updated = await ProjectRisk.findByIdAndUpdate(body.id, body, { new: true });
    return NextResponse.json({ success: true, data: updated });
  } catch {
    return NextResponse.json({ success: false, error: "Failed to update risk" }, { status: 500 });
  }
}
