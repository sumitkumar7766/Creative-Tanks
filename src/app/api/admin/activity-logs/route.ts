import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import { connectToDatabase, isDbConnected } from "@/lib/mongodb";
import { ActivityLog } from "@/models/ActivityLog";
import { escapeRegex } from "@/lib/rate-limit";

// Activity logs are read-only and cannot be edited/deleted by ordinary admins
export async function GET(req: NextRequest) {
  const auth = await requireAdminApi(req, "view");
  if ("errorResponse" in auth) return auth.errorResponse;

  if (!["super_admin", "admin"].includes(auth.user.role)) {
    return NextResponse.json(
      { success: false, error: "Only Admins can inspect system activity logs." },
      { status: 403 }
    );
  }

  try {
    const db = await connectToDatabase();
    if (!db || !isDbConnected()) {
      return NextResponse.json({ success: false, error: "Database unavailable" }, { status: 503 });
    }

    const { searchParams } = new URL(req.url);
    const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10));
    const limit = Math.min(100, Math.max(1, parseInt(searchParams.get("limit") || "25", 10)));
    const search = (searchParams.get("search") || "").trim();
    const entityType = searchParams.get("entityType") || "all";

    const filter: Record<string, any> = {};
    if (entityType !== "all") filter.entityType = entityType;
    if (search) {
      const rx = new RegExp(escapeRegex(search), "i");
      filter.$or = [{ action: rx }, { userEmail: rx }, { details: rx }, { entityType: rx }];
    }

    const [items, total] = await Promise.all([
      ActivityLog.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      ActivityLog.countDocuments(filter),
    ]);

    return NextResponse.json({
      success: true,
      data: items,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch {
    return NextResponse.json({ success: false, error: "Failed to load activity logs" }, { status: 500 });
  }
}
