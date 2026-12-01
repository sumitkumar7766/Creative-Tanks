import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import { connectToDatabase, isDbConnected } from "@/lib/mongodb";
import { Hackathon } from "@/models/Hackathon";
import { TeamMember } from "@/models/TeamMember";
import { sendPortalNotification } from "@/lib/project-progress";
import { logActivity } from "@/lib/activity";
import { sanitizeInput, getClientIp } from "@/lib/rate-limit";

export async function GET(req: NextRequest) {
  const auth = await requireAdminApi(req, "view");
  if ("errorResponse" in auth) return auth.errorResponse;

  try {
    const db = await connectToDatabase();
    if (!db || !isDbConnected()) {
      return NextResponse.json({ success: false, error: "Database unavailable" }, { status: 503 });
    }
    const [hackathons, members] = await Promise.all([
      Hackathon.find().sort({ startDate: -1, createdAt: -1 }).lean(),
      TeamMember.find().select("name designation avatar").lean(),
    ]);
    return NextResponse.json({ success: true, data: { hackathons, members } });
  } catch {
    return NextResponse.json({ success: false, error: "Failed to load hackathons" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const auth = await requireAdminApi(req, "create");
  if ("errorResponse" in auth) return auth.errorResponse;

  try {
    const db = await connectToDatabase();
    if (!db || !isDbConnected()) {
      return NextResponse.json({ success: false, error: "Database unavailable" }, { status: 503 });
    }

    const body = sanitizeInput(await req.json());
    if (!body.name || !body.organizer) {
      return NextResponse.json({ success: false, error: "Hackathon name and organizer required" }, { status: 400 });
    }

    const created = await Hackathon.create({
      ...body,
      startDate: body.startDate ? new Date(body.startDate) : undefined,
      endDate: body.endDate ? new Date(body.endDate) : undefined,
      approvalStatus: "approved",
    });

    for (const m of created.members || []) {
      await sendPortalNotification({
        recipientType: "team",
        recipientId: m.memberId,
        type: "hackathon_update",
        title: `Added to Hackathon: ${created.name}`,
        message: `Role: ${m.role} • Team: ${created.teamName}`,
        link: "/team/hackathons",
        entityType: "hackathon",
        entityId: created._id.toString(),
      });
    }

    await logActivity({
      user: auth.user,
      action: "hackathon_created",
      entityType: "hackathon",
      entityId: created._id.toString(),
      details: `Created hackathon ${created.name} (${created.result})`,
      ip: getClientIp(req),
    });

    return NextResponse.json({ success: true, data: created }, { status: 201 });
  } catch {
    return NextResponse.json({ success: false, error: "Failed to create hackathon" }, { status: 500 });
  }
}
