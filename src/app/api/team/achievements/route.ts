import { NextRequest, NextResponse } from "next/server";
import { requireTeamApi } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { Achievement } from "@/models/Achievement";
import { slugify } from "@/lib/utils";
import { sendPortalNotification } from "@/lib/project-progress";
import { sanitizeInput } from "@/lib/rate-limit";

export async function GET(req: NextRequest) {
  const auth = await requireTeamApi(req);
  if ("errorResponse" in auth) return auth.errorResponse;

  await connectToDatabase();
  const items = await Achievement.find({
    $or: [
      { memberId: auth.member.id },
      { teamMemberIds: auth.member.id },
      { teamMembers: auth.member.name },
    ],
  })
    .sort({ year: -1, createdAt: -1 })
    .lean();

  return NextResponse.json({ success: true, data: items });
}

export async function POST(req: NextRequest) {
  const auth = await requireTeamApi(req);
  if ("errorResponse" in auth) return auth.errorResponse;

  await connectToDatabase();
  const body = sanitizeInput(await req.json());
  if (!body.title || !body.organizer) {
    return NextResponse.json({ success: false, error: "Title and organizer required" }, { status: 400 });
  }

  // Team members cannot self-verify or publish without Admin verification
  const submitForReview = body.verificationStatus === "submitted";
  const created = await Achievement.create({
    title: String(body.title).trim(),
    slug: `${slugify(body.title)}-${Date.now().toString().slice(-4)}`,
    eventName: body.eventName || body.title,
    organizer: String(body.organizer).trim(),
    eventDate: body.eventDate ? new Date(body.eventDate) : undefined,
    year: Number(body.year) || new Date().getFullYear(),
    position: body.position || "Awardee",
    prizeAmount: body.prizeAmount || "",
    category: body.category || "hackathon",
    problemStatement: body.problemStatement || body.description || "Verified team achievement",
    solutionSummary: body.solutionSummary || body.description || "Engineered production solution",
    technologies: Array.isArray(body.technologies) ? body.technologies : [],
    teamLeader: auth.member.name,
    teamMembers: [auth.member.name],
    memberId: auth.member.id,
    hackathonId: body.hackathonId || undefined,
    certificateImage: body.certificateImage || "",
    proofUrl: body.proofUrl || "",
    linkedProject: body.linkedProject || "",
    description: body.description || body.title,
    status: "draft",
    verificationStatus: submitForReview ? "submitted" : "draft",
    isPublished: false,
  });

  if (submitForReview) {
    await sendPortalNotification({
      recipientType: "admin",
      type: "hackathon_update",
      title: `Achievement Verification Requested: ${created.title}`,
      message: `${auth.member.name} submitted "${created.title}" for approval`,
      link: "/admin/achievements",
      entityType: "achievement",
      entityId: created._id.toString(),
    });
  }

  return NextResponse.json({ success: true, data: created }, { status: 201 });
}
