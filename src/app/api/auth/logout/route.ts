import { NextRequest, NextResponse } from "next/server";
import { getSessionFromRequest, AUTH_COOKIE_NAME } from "@/lib/auth";
import { logActivity } from "@/lib/activity";
import { getClientIp } from "@/lib/rate-limit";

export async function POST(req: NextRequest) {
  const user = await getSessionFromRequest(req);
  if (user) {
    await logActivity({
      user,
      action: "logout",
      entityType: "auth",
      entityId: user.id,
      details: `${user.email} signed out of Admin Control Center`,
      ip: getClientIp(req),
    });
  }
  const response = NextResponse.json({ success: true, message: "Logged out successfully" });
  response.cookies.delete(AUTH_COOKIE_NAME);
  return response;
}
