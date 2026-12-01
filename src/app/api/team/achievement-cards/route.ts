import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { requireTeamApi } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { AchievementCard } from "@/models/AchievementCard";
import { Achievement } from "@/models/Achievement";
import { Hackathon } from "@/models/Hackathon";
import { Project } from "@/models/Project";
import { sanitizeInput } from "@/lib/rate-limit";

export async function GET(req: NextRequest) {
  const auth = await requireTeamApi(req);
  if ("errorResponse" in auth) return auth.errorResponse;

  await connectToDatabase();
  const cards = await AchievementCard.find({ memberId: auth.member.id })
    .sort({ createdAt: -1 })
    .lean();
  return NextResponse.json({ success: true, data: cards });
}

export async function POST(req: NextRequest) {
  const auth = await requireTeamApi(req);
  if ("errorResponse" in auth) return auth.errorResponse;

  await connectToDatabase();
  const body = sanitizeInput(await req.json());
  const cardType = body.cardType as "hackathon_winner" | "achievement" | "project_contributor";
  const sourceId = String(body.sourceId || "");
  if (!cardType || !sourceId) {
    return NextResponse.json({ success: false, error: "cardType and sourceId required" }, { status: 400 });
  }

  // Authoritative verification guard: card data must come from verified DB records only
  let title = "";
  let subtitle = "";
  let eventOrOrg = "";
  let positionOrRole = "";
  let projectTitle = "";
  let dateLabel = "2026";
  let technologies: string[] = [];

  if (cardType === "achievement") {
    const ach = await Achievement.findById(sourceId).lean();
    if (
      !ach ||
      (ach.memberId !== auth.member.id && !(ach.teamMembers || []).includes(auth.member.name))
    ) {
      return NextResponse.json({ success: false, error: "Achievement not found" }, { status: 404 });
    }
    if (!["verified", "public"].includes(ach.verificationStatus || "")) {
      return NextResponse.json(
        { success: false, error: "Achievement cards can only be generated for verified achievements." },
        { status: 403 }
      );
    }
    title = ach.title;
    subtitle = ach.eventName;
    eventOrOrg = ach.organizer;
    positionOrRole = ach.position;
    dateLabel = String(ach.year || 2026);
    technologies = ach.technologies || [];
  } else if (cardType === "hackathon_winner") {
    const hack = await Hackathon.findById(sourceId).lean();
    const isMember =
      hack &&
      (hack.submittedByMemberId === auth.member.id ||
        (hack.members || []).some((m: any) => m.memberId === auth.member.id));
    if (!hack || !isMember) {
      return NextResponse.json({ success: false, error: "Hackathon not found" }, { status: 404 });
    }
    if (hack.approvalStatus !== "approved") {
      return NextResponse.json(
        { success: false, error: "Hackathon record must be admin-approved before generating a card." },
        { status: 403 }
      );
    }
    title = hack.name;
    subtitle = hack.projectSubmitted || hack.teamName;
    eventOrOrg = hack.organizer;
    positionOrRole = hack.result;
    projectTitle = hack.projectSubmitted || "";
    dateLabel = hack.startDate ? new Date(hack.startDate).getFullYear().toString() : "2026";
    technologies = hack.technologies || [];
  } else {
    const proj = await Project.findById(sourceId).lean();
    const assignment = (proj?.teamAssignments || []).find(
      (a: any) => a.memberId === auth.member.id
    );
    if (!proj || (!assignment && proj.projectManagerId !== auth.member.id)) {
      return NextResponse.json({ success: false, error: "Assigned project not found" }, { status: 404 });
    }
    title = proj.title;
    subtitle = proj.tagline || proj.shortOverview;
    eventOrOrg = "Creative Tanks Engineering";
    positionOrRole = assignment?.role || "Project Manager";
    projectTitle = proj.title;
    dateLabel = new Date(proj.createdAt).getFullYear().toString();
    technologies = proj.technologies || [];
  }

  const shareSlug = crypto.randomBytes(6).toString("hex");
  const card = await AchievementCard.create({
    shareSlug,
    cardType,
    style: body.style || "orange_black",
    format: body.format || "1080x1080",
    memberId: auth.member.id,
    memberName: auth.member.name,
    sourceId,
    title,
    subtitle,
    eventOrOrg,
    positionOrRole,
    projectTitle,
    dateLabel,
    technologies,
    verified: true,
  });

  return NextResponse.json({ success: true, data: card }, { status: 201 });
}
