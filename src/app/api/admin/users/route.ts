import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi, hashPassword } from "@/lib/auth";
import { connectToDatabase, isDbConnected } from "@/lib/mongodb";
import { AdminUser } from "@/models/AdminUser";
import { adminUserCreateSchema } from "@/lib/validations/admin";
import { ROLE_DEFAULT_PERMISSIONS, AdminRoleSlug } from "@/lib/permissions";
import { sanitizeInput, getClientIp } from "@/lib/rate-limit";
import { logActivity } from "@/lib/activity";

export async function GET(req: NextRequest) {
  const auth = await requireAdminApi(req, "manage_users");
  if ("errorResponse" in auth) return auth.errorResponse;

  try {
    const db = await connectToDatabase();
    if (!db || !isDbConnected()) {
      return NextResponse.json({ success: false, error: "Database unavailable" }, { status: 503 });
    }

    const users = await AdminUser.find()
      .select("-passwordHash")
      .sort({ createdAt: -1 })
      .lean();
    return NextResponse.json({ success: true, data: users });
  } catch {
    return NextResponse.json({ success: false, error: "Failed to load users" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const auth = await requireAdminApi(req, "manage_users");
  if ("errorResponse" in auth) return auth.errorResponse;

  try {
    const db = await connectToDatabase();
    if (!db || !isDbConnected()) {
      return NextResponse.json({ success: false, error: "Database unavailable" }, { status: 503 });
    }

    const raw = sanitizeInput(await req.json());
    const parsed = adminUserCreateSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: parsed.error.issues[0]?.message || "Invalid input" },
        { status: 400 }
      );
    }

    const { name, email, password, role, permissions, phone, isActive } = parsed.data;
    const passwordHash = await hashPassword(password);
    const resolvedPermissions =
      permissions && permissions.length > 0
        ? permissions
        : ROLE_DEFAULT_PERMISSIONS[role as AdminRoleSlug];

    const created = await AdminUser.create({
      name,
      email: email.toLowerCase(),
      passwordHash,
      role,
      permissions: resolvedPermissions,
      phone,
      isActive,
    });

    await logActivity({
      user: auth.user,
      action: "user_created",
      entityType: "user",
      entityId: created._id.toString(),
      details: `Created admin user ${created.email} (${created.role})`,
      ip: getClientIp(req),
    });

    const { passwordHash: _, ...safeUser } = created.toObject();
    return NextResponse.json({ success: true, data: safeUser }, { status: 201 });
  } catch (err: any) {
    if (err.code === 11000) {
      return NextResponse.json({ success: false, error: "Email already exists" }, { status: 409 });
    }
    return NextResponse.json({ success: false, error: "Failed to create user" }, { status: 500 });
  }
}
