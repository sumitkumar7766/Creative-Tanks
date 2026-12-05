import { NextRequest, NextResponse } from "next/server";
import { requireTeamApi } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { Hackathon, HACKATHON_RESULTS, HACKATHON_STATUSES } from "@/models/Hackathon";
import { sendPortalNotification } from "@/lib/project-progress";
import { logActivity } from "@/lib/activity";

export async function GET(req: NextRequest) {
  const auth = await requireTeamApi(req);
  if ("errorResponse" in auth) return auth.errorResponse;

  await connectToDatabase();
  const hackathons = await Hackathon.find({
    $or: [
      { submittedByMemberId: auth.member.id },
      { "members.memberId": auth.member.id },
    ],
  })
    .sort({ startDate: -1, createdAt: -1 })
    .lean();

  return NextResponse.json({ success: true, data: hackathons });
}

export async function POST(req: NextRequest) {
  const auth = await requireTeamApi(req);
  if ("errorResponse" in auth) return auth.errorResponse;

  await connectToDatabase();
  const body = await req.json();

  const name = String(body.name || "").trim();
  const organizer = String(body.organizer || "").trim();

  if (!name || !organizer) {
    return NextResponse.json(
      { success: false, error: "Hackathon name and organizer are required." },
      { status: 400 }
    );
  }

  const allowedMode = ["online", "offline", "hybrid"].includes(body.mode) ? body.mode : "hybrid";
  const result = HACKATHON_RESULTS.includes(body.result) ? body.result : "Participation";
  const participationStatus = HACKATHON_STATUSES.includes(body.participationStatus)
    ? body.participationStatus
    : result === "Winner" || result === "First Place"
    ? "Won"
    : "Submitted";

  const technologies = Array.isArray(body.technologies)
    ? body.technologies.map((t: unknown) => String(t).trim()).filter(Boolean)
    : typeof body.technologies === "string"
    ? body.technologies
        .split(",")
        .map((t: string) => t.trim())
        .filter(Boolean)
    : [];

  const created = await Hackathon.create({
    name,
    organizer,
    location: String(body.location || "").trim() || (allowedMode === "online" ? "Online" : "India"),
    mode: allowedMode,
    startDate: body.startDate ? new Date(body.startDate) : undefined,
    endDate: body.endDate ? new Date(body.endDate) : undefined,
    teamName: String(body.teamName || "Creative Tanks").trim(),
    members: [
      {
        memberId: auth.member.id,
        memberName: auth.member.name,
        role: String(body.role || "Participant").trim(),
      },
    ],
    projectSubmitted: body.projectSubmitted ? String(body.projectSubmitted).trim() : undefined,
    technologies,
    participationStatus,
    result,
    prize: body.prize ? String(body.prize).trim() : undefined,
    certificate: body.certificate ? String(body.certificate).trim() : undefined,
    proofUrl: body.proofUrl ? String(body.proofUrl).trim() : undefined,
    description: body.description ? String(body.description).trim() : undefined,
    approvalStatus: "pending",
    submittedByMemberId: auth.member.id,
  });

  await Promise.all([
    sendPortalNotification({
      recipientType: "admin",
      type: "hackathon_update",
      title: `Hackathon Participation Submitted: ${created.name}`,
      message: `${auth.member.name} submitted "${created.name}" (${result}) for verification`,
      link: "/admin/hackathons",
      entityType: "hackathon",
      entityId: String(created._id),
    }),
    logActivity({
      user: { id: auth.member.id, email: auth.member.email, role: "team" },
      action: "team_hackathon_submitted",
      entityType: "hackathon",
      entityId: String(created._id),
      details: `${auth.member.name} submitted hackathon "${created.name}"`,
    }),
  ]);

  return NextResponse.json({ success: true, data: created }, { status: 201 });
}

export async function DELETE(req: NextRequest) {
  const auth = await requireTeamApi(req);
  if ("errorResponse" in auth) return auth.errorResponse;

  await connectToDatabase();
  const id = req.nextUrl.searchParams.get("id");
  if (!id) {
    return NextResponse.json({ success: false, error: "Hackathon id is required" }, { status: 400 });
  }

  const existing = await Hackathon.findById(id);
  if (!existing) {
    return NextResponse.json({ success: false, error: "Hackathon not found" }, { status: 404 });
  }

  if (existing.submittedByMemberId !== auth.member.id) {
    return NextResponse.json({ success: false, error: "Not authorized to withdraw this entry" }, { status: 403 });
  }

  if (existing.approvalStatus !== "pending") {
    return NextResponse.json(
      { success: false, error: "Only pending submissions can be withdrawn." },
      { status: 400 }
    );
  }

  await Hackathon.deleteOne({ _id: existing._id });
  return NextResponse.json({ success: true });
}
