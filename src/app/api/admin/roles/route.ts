import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import { connectToDatabase, isDbConnected } from "@/lib/mongodb";
import { Role } from "@/models/Role";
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
    const roles = await Role.find().sort({ isSystem: -1, name: 1 }).lean();
    return NextResponse.json({ success: true, data: roles });
  } catch {
    return NextResponse.json({ success: false, error: "Failed to load roles" }, { status: 500 });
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

    const body = sanitizeInput(await req.json());
    if (!body.name || !body.slug) {
      return NextResponse.json({ success: false, error: "Name and slug required" }, { status: 400 });
    }

    const created = await Role.create({
      name: String(body.name),
      slug: String(body.slug).toLowerCase().replace(/\s+/g, "_"),
      description: String(body.description || ""),
      permissions: Array.isArray(body.permissions) ? body.permissions : ["view"],
      isSystem: false,
    });

    await logActivity({
      user: auth.user,
      action: "role_created",
      entityType: "role",
      entityId: created._id.toString(),
      details: `Created role ${created.name}`,
      ip: getClientIp(req),
    });

    return NextResponse.json({ success: true, data: created }, { status: 201 });
  } catch (err: any) {
    if (err.code === 11000) {
      return NextResponse.json({ success: false, error: "Role slug already exists" }, { status: 409 });
    }
    return NextResponse.json({ success: false, error: "Failed to create role" }, { status: 500 });
  }
}
