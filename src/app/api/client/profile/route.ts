import { NextRequest, NextResponse } from "next/server";
import { requireClientApi } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { Client } from "@/models/Client";
import { sanitizeInput } from "@/lib/rate-limit";

export async function GET(req: NextRequest) {
  const auth = await requireClientApi(req);
  if ("errorResponse" in auth) return auth.errorResponse;

  await connectToDatabase();
  const profile = await Client.findById(auth.client.id)
    .select("name company clientType email phone whatsapp website address avatar notificationPreferences accountStatus activatedAt lastLogin")
    .lean();
  return NextResponse.json({ success: true, data: profile });
}

export async function PATCH(req: NextRequest) {
  const auth = await requireClientApi(req);
  if ("errorResponse" in auth) return auth.errorResponse;

  await connectToDatabase();
  const body = sanitizeInput(await req.json());
  const allowed: Record<string, any> = {};
  if (body.name) allowed.name = String(body.name).trim();
  if (body.phone !== undefined) allowed.phone = String(body.phone).trim();
  if (body.whatsapp !== undefined) allowed.whatsapp = String(body.whatsapp).trim();
  if (body.website !== undefined) allowed.website = String(body.website).trim();
  if (body.address !== undefined) allowed.address = String(body.address).trim();
  if (body.notificationPreferences) allowed.notificationPreferences = body.notificationPreferences;

  const updated = await Client.findByIdAndUpdate(auth.client.id, allowed, { new: true })
    .select("name company clientType email phone whatsapp website address avatar notificationPreferences")
    .lean();
  return NextResponse.json({ success: true, data: updated });
}
