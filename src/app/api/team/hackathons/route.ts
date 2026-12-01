import { NextRequest, NextResponse } from "next/server";
import { requireTeamApi } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { Hackathon } from "@/models/Hackathon";
import { sendPortalNotification } from "@/lib/project-progress";
import { sanitizeInput } from "@/lib/rate-limit";

export async function GET(req: NextRequest) {
  const auth = await requireTeamApi(req);
  if ("errorResponse" in auth) return auth.errorResponse;

  await connectToDatabase();
  const hackathons = await Hackathon.find({
    $or: [{ "members.memberId": auth.member.id }, { submittedByMemberId: auth.member.id }],
  })
    .sort({ startDate: -1 })
    .lean();

  return NextResponse.json({ success: true, data: hackathons });
}

export async function POST(req: NextRequest) {
  const auth = await requireTeamApi(req);
  if ("errorResponse" in auth) return auth.errorResponse;

  await connectToDatabase();
  const body = sanitizeInput(await req.json());
  if (!body.name || !body.organizer) {
    return NextResponse.json({ success: false, error: "Name and organizer required" }, { status: 400 });
  }

  const created = await Hackathon.create({
    ...body,
    startDate: body.startDate ? new Date(body.startDate) : undefined,
    endDate: body.endDate ? new Date(body.endDate) : undefined,
    members: [
      {
        memberId: auth.member.id,
        memberName: auth.member.name,
        role: body.memberRole || auth.member.designation || "Participant",
      },
    ],
    approvalStatus: "pending",
    submittedByMemberId: auth.member.id,
  });

  await sendPortalNotification({
    recipientType: "admin",
    type: "hackathon_update",
    title: `Hackathon Participation Submitted: ${created.name}`,
    message: `${auth.member.name} submitted "${created.name}" for verification`,
    link: "/admin/hackathons",
    entityType: "hackathon",
    entityId: created._id.toString(),
  });

  return NextResponse.json({ success: true, data: created }, { status: 201 });
}
