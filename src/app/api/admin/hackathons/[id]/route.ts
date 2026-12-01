import { NextRequest, NextResponse } from "next/server";
import { Types } from "mongoose";
import { requireAdminApi } from "@/lib/auth";
import { connectToDatabase, isDbConnected } from "@/lib/mongodb";
import { Hackathon } from "@/models/Hackathon";
import { sanitizeInput } from "@/lib/rate-limit";

export async function PATCH(req: NextRequest, context: { params: Promise<{ id: string }> }) {
  const auth = await requireAdminApi(req, "edit");
  if ("errorResponse" in auth) return auth.errorResponse;

  const { id } = await context.params;
  if (!Types.ObjectId.isValid(id)) {
    return NextResponse.json({ success: false, error: "Invalid ID" }, { status: 400 });
  }
  try {
    const db = await connectToDatabase();
    if (!db || !isDbConnected()) {
      return NextResponse.json({ success: false, error: "Database unavailable" }, { status: 503 });
    }
    const body = sanitizeInput(await req.json());
    if (body.startDate) body.startDate = new Date(body.startDate);
    if (body.endDate) body.endDate = new Date(body.endDate);
    const updated = await Hackathon.findByIdAndUpdate(id, body, { new: true });
    if (!updated) return NextResponse.json({ success: false, error: "Not found" }, { status: 404 });
    return NextResponse.json({ success: true, data: updated });
  } catch {
    return NextResponse.json({ success: false, error: "Failed to update hackathon" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, context: { params: Promise<{ id: string }> }) {
  const auth = await requireAdminApi(req, "delete");
  if ("errorResponse" in auth) return auth.errorResponse;

  const { id } = await context.params;
  if (!Types.ObjectId.isValid(id)) {
    return NextResponse.json({ success: false, error: "Invalid ID" }, { status: 400 });
  }
  try {
    await connectToDatabase();
    await Hackathon.findByIdAndDelete(id);
    return NextResponse.json({ success: true, message: "Deleted" });
  } catch {
    return NextResponse.json({ success: false, error: "Delete failed" }, { status: 500 });
  }
}
