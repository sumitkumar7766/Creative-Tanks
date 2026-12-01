import { NextRequest, NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { requireAdminApi } from "@/lib/auth";
import { connectToDatabase, isDbConnected } from "@/lib/mongodb";
import { ensureDatabaseBootstrapped } from "@/lib/db-seed";
import { WebsiteSettings } from "@/models/WebsiteSettings";
import { sanitizeInput, getClientIp } from "@/lib/rate-limit";
import { logActivity } from "@/lib/activity";

export async function GET(req: NextRequest) {
  const auth = await requireAdminApi(req, "view");
  if ("errorResponse" in auth) return auth.errorResponse;

  try {
    await ensureDatabaseBootstrapped();
    const db = await connectToDatabase();
    if (!db || !isDbConnected()) {
      return NextResponse.json({ success: false, error: "Database unavailable" }, { status: 503 });
    }

    const settings = await WebsiteSettings.findOne().lean();
    return NextResponse.json({ success: true, data: settings });
  } catch {
    return NextResponse.json({ success: false, error: "Failed to load settings" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  const auth = await requireAdminApi(req, "manage_settings");
  if ("errorResponse" in auth) return auth.errorResponse;

  try {
    const db = await connectToDatabase();
    if (!db || !isDbConnected()) {
      return NextResponse.json({ success: false, error: "Database unavailable" }, { status: 503 });
    }

    const clean = sanitizeInput(await req.json());

    // Maintenance Mode restricted to Super Admin
    if (clean.maintenanceMode && auth.user.role !== "super_admin") {
      return NextResponse.json(
        { success: false, error: "Only Super Admin can toggle Maintenance Mode." },
        { status: 403 }
      );
    }

    let existing = await WebsiteSettings.findOne();
    if (!existing) {
      existing = await WebsiteSettings.create(clean);
    } else {
      Object.assign(existing, clean);
      await existing.save();
    }

    await logActivity({
      user: auth.user,
      action: "settings_updated",
      entityType: "settings",
      entityId: existing._id.toString(),
      details: `Updated website settings (${Object.keys(clean).slice(0, 4).join(", ")})`,
      ip: getClientIp(req),
    });

    revalidateTag("public-data", "max");
    revalidatePath("/", "layout");
    return NextResponse.json({ success: true, data: existing });
  } catch (err) {
    console.error("Settings PATCH error:", err);
    return NextResponse.json({ success: false, error: "Failed to update settings" }, { status: 500 });
  }
}
