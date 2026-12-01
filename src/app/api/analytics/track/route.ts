import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase, isDbConnected } from "@/lib/mongodb";
import { AnalyticsEvent } from "@/models/AnalyticsEvent";
import { getClientIp, checkRateLimit } from "@/lib/rate-limit";

const ALLOWED_EVENTS = new Set([
  "page_view",
  "project_view",
  "service_view",
  "achievement_view",
  "pricing_view",
  "builder_start",
  "builder_step",
  "builder_complete",
  "enquiry_submit",
  "whatsapp_click",
  "email_click",
  "package_click",
  "project_click",
]);

export async function POST(req: NextRequest) {
  try {
    const ua = req.headers.get("user-agent") || "";
    if (/bot|crawler|spider|headless|curl|wget/i.test(ua)) {
      return NextResponse.json({ success: true, ignored: "bot" });
    }

    const ip = getClientIp(req);
    const rate = checkRateLimit(`track:${ip}`, 120, 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json({ success: false, error: "Rate limited" }, { status: 429 });
    }

    const body = await req.json();
    const { eventType, path, entitySlug, sessionId, metadata } = body;

    if (!eventType || !ALLOWED_EVENTS.has(eventType) || !path) {
      return NextResponse.json({ success: false, error: "Invalid event" }, { status: 400 });
    }

    const db = await connectToDatabase();
    if (db && isDbConnected()) {
      await AnalyticsEvent.create({
        eventType,
        path: String(path).slice(0, 200),
        entitySlug: entitySlug ? String(entitySlug).slice(0, 120) : undefined,
        sessionId: sessionId ? String(sessionId).slice(0, 80) : undefined,
        referrer: req.headers.get("referer") || undefined,
        metadata: typeof metadata === "object" ? metadata : undefined,
        ip,
        userAgent: ua.slice(0, 200),
      });
    }

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ success: false }, { status: 500 });
  }
}
