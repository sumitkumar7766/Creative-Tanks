import { NextRequest, NextResponse } from "next/server";
import { Types } from "mongoose";
import { requireAdminApi, hashPassword } from "@/lib/auth";
import { connectToDatabase, isDbConnected } from "@/lib/mongodb";
import { AdminUser } from "@/models/AdminUser";
import { ROLE_DEFAULT_PERMISSIONS, AdminRoleSlug } from "@/lib/permissions";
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
    return NextResponse.json({ success: false, error: "Invalid user ID" }, { status: 400 });
  }

  try {
    const db = await connectToDatabase();
    if (!db || !isDbConnected()) {
      return NextResponse.json({ success: false, error: "Database unavailable" }, { status: 503 });
    }

    const body = sanitizeInput(await req.json());
    const update: Record<string, any> = {};
    if (body.name) update.name = String(body.name);
    if (body.role) {
      update.role = body.role;
      if (!body.permissions) {
        update.permissions = ROLE_DEFAULT_PERMISSIONS[body.role as AdminRoleSlug] || [];
      }
    }
    if (Array.isArray(body.permissions)) update.permissions = body.permissions;
    if (typeof body.isActive === "boolean") update.isActive = body.isActive;
    if (body.phone !== undefined) update.phone = String(body.phone);
    if (body.password && String(body.password).length >= 8) {
      update.passwordHash = await hashPassword(String(body.password));
    }

    const updated = await AdminUser.findByIdAndUpdate(id, update, { new: true })
      .select("-passwordHash")
      .lean();
    if (!updated) {
      return NextResponse.json({ success: false, error: "User not found" }, { status: 404 });
    }

    await logActivity({
      user: auth.user,
      action: "user_updated",
      entityType: "user",
      entityId: id,
      details: `Updated admin user ${updated.email} (${updated.role})`,
      ip: getClientIp(req),
    });

    return NextResponse.json({ success: true, data: updated });
  } catch {
    return NextResponse.json({ success: false, error: "Failed to update user" }, { status: 500 });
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
    return NextResponse.json({ success: false, error: "Invalid user ID" }, { status: 400 });
  }
  if (id === auth.user.id) {
    return NextResponse.json(
      { success: false, error: "You cannot delete your own active account." },
      { status: 400 }
    );
  }

  try {
    const db = await connectToDatabase();
    if (!db || !isDbConnected()) {
      return NextResponse.json({ success: false, error: "Database unavailable" }, { status: 503 });
    }

    const deleted = await AdminUser.findByIdAndDelete(id);
    if (!deleted) {
      return NextResponse.json({ success: false, error: "User not found" }, { status: 404 });
    }

    await logActivity({
      user: auth.user,
      action: "user_deleted",
      entityType: "user",
      entityId: id,
      details: `Removed admin user ${deleted.email}`,
      ip: getClientIp(req),
    });

    return NextResponse.json({ success: true, message: "User deleted" });
  } catch {
    return NextResponse.json({ success: false, error: "Failed to delete user" }, { status: 500 });
  }
}
