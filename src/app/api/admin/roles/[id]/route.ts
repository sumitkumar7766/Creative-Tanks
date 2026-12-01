import { NextRequest, NextResponse } from "next/server";
import { Types } from "mongoose";
import { requireAdminApi } from "@/lib/auth";
import { connectToDatabase, isDbConnected } from "@/lib/mongodb";
import { Role } from "@/models/Role";
import { sanitizeInput, getClientIp } from "@/lib/rate-limit";
import { logActivity } from "@/lib/activity";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi(req, "manage_users");
  if ("errorResponse" in auth) return auth.errorResponse;

  const { id } = await context.params;
  if (!Types.ObjectId.isValid(id)) {
    return NextResponse.json({ success: false, error: "Invalid role ID" }, { status: 400 });
  }

  try {
    const db = await connectToDatabase();
    if (!db || !isDbConnected()) {
      return NextResponse.json({ success: false, error: "Database unavailable" }, { status: 503 });
    }

    const body = sanitizeInput(await req.json());
    const update: Record<string, any> = {};
    if (body.name) update.name = String(body.name);
    if (body.description !== undefined) update.description = String(body.description);
    if (Array.isArray(body.permissions)) update.permissions = body.permissions;

    const updated = await Role.findByIdAndUpdate(id, update, { new: true });
    if (!updated) {
      return NextResponse.json({ success: false, error: "Role not found" }, { status: 404 });
    }

    await logActivity({
      user: auth.user,
      action: "role_updated",
      entityType: "role",
      entityId: id,
      details: `Updated permissions for role ${updated.name}`,
      ip: getClientIp(req),
    });

    return NextResponse.json({ success: true, data: updated });
  } catch {
    return NextResponse.json({ success: false, error: "Failed to update role" }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi(req, "manage_users");
  if ("errorResponse" in auth) return auth.errorResponse;

  const { id } = await context.params;
  if (!Types.ObjectId.isValid(id)) {
    return NextResponse.json({ success: false, error: "Invalid role ID" }, { status: 400 });
  }

  try {
    const db = await connectToDatabase();
    if (!db || !isDbConnected()) {
      return NextResponse.json({ success: false, error: "Database unavailable" }, { status: 503 });
    }

    const role = await Role.findById(id);
    if (!role) return NextResponse.json({ success: false, error: "Not found" }, { status: 404 });
    if (role.isSystem) {
      return NextResponse.json(
        { success: false, error: "System built-in roles cannot be deleted." },
        { status: 400 }
      );
    }

    await Role.findByIdAndDelete(id);
    return NextResponse.json({ success: true, message: "Role deleted" });
  } catch {
    return NextResponse.json({ success: false, error: "Failed to delete role" }, { status: 500 });
  }
}
