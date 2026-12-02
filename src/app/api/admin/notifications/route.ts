import { NextRequest, NextResponse } from "next/server";
import { Types } from "mongoose";
import { requireAdminApi } from "@/lib/auth";
import { connectToDatabase, isDbConnected } from "@/lib/mongodb";
import { Notification } from "@/models/Notification";

export async function GET(req: NextRequest) {
  const auth = await requireAdminApi(req, "view");
  if ("errorResponse" in auth) return auth.errorResponse;

  try {
    const db = await connectToDatabase();
    if (!db || !isDbConnected()) {
      return NextResponse.json({ success: false, error: "Database unavailable" }, { status: 503 });
    }

    const { searchParams } = new URL(req.url);
    const onlyUnread = searchParams.get("unread") === "true";
    const adminScope = {
      $or: [{ recipientType: "admin" as const }, { recipientType: { $exists: false } }],
    };
    const filter: Record<string, any> = onlyUnread ? { ...adminScope, isRead: false } : adminScope;

    const [items, unreadCount] = await Promise.all([
      Notification.find(filter).sort({ createdAt: -1 }).limit(50).lean(),
      Notification.countDocuments({ ...adminScope, isRead: false }),
    ]);

    return NextResponse.json({ success: true, data: items, unreadCount });
  } catch {
    return NextResponse.json({ success: false, error: "Failed to load notifications" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  const auth = await requireAdminApi(req, "view");
  if ("errorResponse" in auth) return auth.errorResponse;

  try {
    const db = await connectToDatabase();
    if (!db || !isDbConnected()) {
      return NextResponse.json({ success: false, error: "Database unavailable" }, { status: 503 });
    }

    const body = await req.json();
    if (body.markAllRead) {
      await Notification.updateMany(
        { $or: [{ recipientType: "admin" }, { recipientType: { $exists: false } }], isRead: false },
        { isRead: true }
      );
      return NextResponse.json({ success: true, message: "All notifications marked as read" });
    }

    if (body.id && Types.ObjectId.isValid(body.id)) {
      await Notification.findByIdAndUpdate(body.id, { isRead: Boolean(body.isRead ?? true) });
      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ success: false, error: "Invalid request" }, { status: 400 });
  } catch {
    return NextResponse.json({ success: false, error: "Failed to update notification" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const auth = await requireAdminApi(req, "view");
  if ("errorResponse" in auth) return auth.errorResponse;

  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    const db = await connectToDatabase();
    if (!db || !isDbConnected()) {
      return NextResponse.json({ success: false, error: "Database unavailable" }, { status: 503 });
    }

    if (id && Types.ObjectId.isValid(id)) {
      await Notification.findByIdAndDelete(id);
      return NextResponse.json({ success: true });
    }
    return NextResponse.json({ success: false, error: "Notification ID required" }, { status: 400 });
  } catch {
    return NextResponse.json({ success: false, error: "Delete failed" }, { status: 500 });
  }
}
