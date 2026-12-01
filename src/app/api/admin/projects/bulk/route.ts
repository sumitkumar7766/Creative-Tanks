import { NextRequest, NextResponse } from "next/server";
import { Types } from "mongoose";
import { Project } from "@/models/Project";
import { connectToDatabase, isDbConnected } from "@/lib/mongodb";
import { requireAdminApi } from "@/lib/auth";
import { logActivity } from "@/lib/activity";
import { getClientIp } from "@/lib/rate-limit";

export async function POST(req: NextRequest) {
  try {
    const { action, ids } = await req.json();
    const perm = action === "delete" ? "delete" : action === "publish" || action === "unpublish" ? "publish" : "edit";
    const auth = await requireAdminApi(req, perm);
    if ("errorResponse" in auth) return auth.errorResponse;

    if (!Array.isArray(ids) || ids.length === 0) {
      return NextResponse.json({ success: false, error: "No items selected" }, { status: 400 });
    }

    const validIds = ids.filter((id) => Types.ObjectId.isValid(id));
    if (validIds.length === 0) {
      return NextResponse.json({ success: false, error: "Invalid IDs" }, { status: 400 });
    }

    const db = await connectToDatabase();
    if (!db || !isDbConnected()) {
      return NextResponse.json({ success: false, error: "Database unavailable" }, { status: 503 });
    }

    if (action === "publish") {
      await Project.updateMany({ _id: { $in: validIds } }, { publishStatus: "published" });
    } else if (action === "unpublish") {
      await Project.updateMany({ _id: { $in: validIds } }, { publishStatus: "draft" });
    } else if (action === "archive") {
      await Project.updateMany({ _id: { $in: validIds } }, { status: "archived" });
    } else if (action === "delete") {
      await Project.deleteMany({ _id: { $in: validIds } });
    } else {
      return NextResponse.json({ success: false, error: "Unsupported bulk action" }, { status: 400 });
    }

    await logActivity({
      user: auth.user,
      action: `project_bulk_${action}`,
      entityType: "project",
      details: `Bulk ${action} on ${validIds.length} projects`,
      ip: getClientIp(req),
    });

    return NextResponse.json({ success: true, count: validIds.length });
  } catch (err) {
    return NextResponse.json({ success: false, error: "Bulk action failed" }, { status: 500 });
  }
}
