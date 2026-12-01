import { NextRequest, NextResponse } from "next/server";
import { requireClientApi } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { Notification } from "@/models/Notification";

export async function GET(req: NextRequest) {
  const auth = await requireClientApi(req);
  if ("errorResponse" in auth) return auth.errorResponse;

  await connectToDatabase();
  const items = await Notification.find({
    recipientType: "client",
    recipientId: auth.client.id,
  })
    .sort({ createdAt: -1 })
    .limit(50)
    .lean();
  return NextResponse.json({ success: true, data: items });
}

export async function PATCH(req: NextRequest) {
  const auth = await requireClientApi(req);
  if ("errorResponse" in auth) return auth.errorResponse;

  await connectToDatabase();
  const body = await req.json().catch(() => ({}));
  if (body.id) {
    await Notification.findOneAndUpdate(
      { _id: body.id, recipientType: "client", recipientId: auth.client.id },
      { isRead: true }
    );
  } else {
    await Notification.updateMany(
      { recipientType: "client", recipientId: auth.client.id, isRead: false },
      { isRead: true }
    );
  }
  return NextResponse.json({ success: true });
}
