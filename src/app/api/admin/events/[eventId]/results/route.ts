import { NextRequest, NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { requireAdminApi } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { Event } from "@/models/Event";
import { EventMembership } from "@/models/EventMembership";
import { Achievement } from "@/models/Achievement";
import { AchievementCard } from "@/models/AchievementCard";
import { TeamMember } from "@/models/TeamMember";
import {
  isValidObjectId,
  recordEventActivity,
  notifyEventParticipants,
} from "@/lib/event-access";
import { sanitizeInput } from "@/lib/rate-limit";

function slugify(s: string) {
  return s
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ eventId: string }> }
) {
  const auth = await requireAdminApi(req, "publish");
  if ("errorResponse" in auth) return auth.errorResponse;

  const { eventId } = await context.params;
  if (!isValidObjectId(eventId)) {
    return NextResponse.json({ success: false, error: "Invalid event ID" }, { status: 400 });
  }

  await connectToDatabase();
  const event = await Event.findById(eventId);
  if (!event) {
    return NextResponse.json({ success: false, error: "Event not found" }, { status: 404 });
  }

  const body = sanitizeInput(await req.json());

  // Mode 1: Verify individual member certificate/proof submission
  if (body.membershipId && isValidObjectId(body.membershipId)) {
    const m = await EventMembership.findOne({ _id: body.membershipId, eventId });
    if (!m) {
      return NextResponse.json({ success: false, error: "Membership not found" }, { status: 404 });
    }
    const decision = body.decision === "reject" ? "rejected" : "verified";
    m.achievementVerificationStatus = decision;
    if (decision === "verified") {
      m.achievementVerifiedBy = auth.user.name;
      m.achievementVerifiedAt = new Date();
      if (body.participationResult) m.participationResult = body.participationResult;
      if (body.individualAward) m.individualAward = body.individualAward;

      // Generate shareable achievement card for the verified participant
      const cardSlug = `${slugify(event.name)}-${slugify(m.memberName)}-${Date.now().toString(36).slice(-4)}`;
      await AchievementCard.create({
        shareSlug: cardSlug,
        cardType: "hackathon_winner",
        style: "orange_black",
        format: "1080x1080",
        memberId: m.memberId,
        memberName: m.memberName,
        sourceId: eventId,
        title: `${event.name} — ${m.individualAward || event.resultSummary?.resultStatus || "Participant"}`,
        subtitle: m.role,
        eventOrOrg: event.organizer,
        positionOrRole: m.individualAward || event.resultSummary?.rank || m.role,
        projectTitle: event.projectLink?.projectName || event.name,
        dateLabel: String(event.eventYear || new Date().getFullYear()),
        technologies: event.projectLink?.techStack || [],
        verified: true,
      });
      m.shareableCardSlug = cardSlug;

      // Sync verified event achievement into TeamMember.profileAchievements (auto-approved if profile exists)
      await TeamMember.findByIdAndUpdate(m.memberId, {
        $push: {
          profileAchievements: {
            id: `ev-${eventId}`,
            title: `${event.name} (${m.individualAward || event.resultSummary?.resultStatus || "Verified"})`,
            eventName: event.organizer,
            type: ["Winner", "First Place", "Second Place", "Third Place", "Runner-up"].includes(
              event.resultSummary?.resultStatus || ""
            )
              ? "win"
              : "hackathon",
            rank: event.resultSummary?.rank || m.individualAward || "",
            year: String(event.eventYear || new Date().getFullYear()),
            description: `Role: ${m.role}. ${event.projectLink?.projectName ? `Project: ${event.projectLink.projectName}` : ""}`,
            certificateUrl: m.individualCertificateUrl || event.resultSummary?.certificateUrl || "",
            proofUrl: m.individualProofUrl || event.resultSummary?.resultAnnouncementUrl || "",
            visibility: "public",
            approvalStatus: "approved",
          },
        },
      });
    }
    await m.save();

    await Promise.all([
      recordEventActivity({
        eventId,
        actorId: auth.user.id,
        actorName: auth.user.name,
        actorRole: "admin",
        activityType: "member_achievement_verified",
        message: `${auth.user.name} ${decision} ${m.memberName}'s achievement & certificate for "${event.name}".`,
      }),
      notifyEventParticipants({
        eventId,
        memberIds: [m.memberId],
        type: "hackathon_update",
        title:
          decision === "verified"
            ? `Achievement Verified: ${event.name}`
            : `Achievement Submission Needs Revision: ${event.name}`,
        message:
          decision === "verified"
            ? `Your participation/award for ${event.name} is verified and added to your achievement cards!`
            : `Admin requested changes to your proof submission for ${event.name}.`,
      }),
    ]);

    return NextResponse.json({ success: true, data: m });
  }

  // Mode 2: Publish & verify overall Event Result
  const verified = Boolean(body.verified ?? true);
  event.resultSummary = {
    ...(event.resultSummary as any),
    resultStatus: body.resultStatus || event.resultSummary?.resultStatus || "Pending",
    rank: body.rank ?? event.resultSummary?.rank ?? "",
    prizeMoney: body.prizeMoney ?? event.resultSummary?.prizeMoney ?? "",
    awardCategory: body.awardCategory ?? event.resultSummary?.awardCategory ?? "",
    certificateUrl: body.certificateUrl ?? event.resultSummary?.certificateUrl ?? "",
    resultAnnouncementUrl:
      body.resultAnnouncementUrl ?? event.resultSummary?.resultAnnouncementUrl ?? "",
    eventPhotos: Array.isArray(body.eventPhotos)
      ? body.eventPhotos
      : event.resultSummary?.eventPhotos || [],
    winningProjectTitle:
      body.winningProjectTitle ??
      event.resultSummary?.winningProjectTitle ??
      event.projectLink?.projectName ??
      "",
    proofLinks: Array.isArray(body.proofLinks)
      ? body.proofLinks
      : event.resultSummary?.proofLinks || [],
    juryFeedback: body.juryFeedback ?? event.resultSummary?.juryFeedback ?? "",
    verified,
    verifiedBy: verified ? auth.user.name : undefined,
    verifiedAt: verified ? new Date() : undefined,
  };
  if (body.markEventCompleted) {
    event.status = "completed";
  }

  const memberships = await EventMembership.find({
    eventId,
    status: { $in: ["Accepted", "Active", "Completed"] },
  });

  // Never publicly display unverified results; only publish to Achievement & Cards when verified
  if (verified && body.publishToPortfolio) {
    const leader = memberships.find((m) => m.isTeamLeader) || memberships[0];
    const achSlug = slugify(`${event.name}-${event.eventYear}`);
    const existingAch = await Achievement.findOne({ slug: achSlug });
    const achPayload = {
      title: `${event.name} — ${event.resultSummary.resultStatus}`,
      slug: existingAch ? achSlug : `${achSlug}-${eventId.slice(-4)}`,
      eventName: event.name,
      organizer: event.organizer,
      eventDate: event.startDate || new Date(),
      year: event.eventYear || new Date().getFullYear(),
      position: event.resultSummary.rank || event.resultSummary.resultStatus,
      prizeAmount: event.resultSummary.prizeMoney || "",
      category: (
        event.resultSummary.resultStatus === "Winner" || event.resultSummary.resultStatus === "First Place"
          ? "winner"
          : event.resultSummary.resultStatus === "Finalist"
          ? "grand_finalist"
          : "hackathon"
      ) as "winner" | "grand_finalist" | "hackathon",
      problemStatement: event.projectLink?.problemStatement || event.problemStatements?.[0] || event.description || event.name,
      solutionSummary: event.projectLink?.solution || event.projectLink?.description || event.description || event.name,
      technologies: event.projectLink?.techStack || [],
      teamLeader: leader?.memberName || "Creative Tanks",
      teamMembers: memberships.map((m) => m.memberName),
      teamMemberIds: memberships.map((m) => m.memberId),
      certificateImage: event.resultSummary.certificateUrl || event.bannerUrl || "/images/logo.png",
      certificates: event.resultSummary.certificateUrl ? [event.resultSummary.certificateUrl] : [],
      eventPhotos: event.resultSummary.eventPhotos || [],
      proofUrl: event.resultSummary.resultAnnouncementUrl || "",
      linkedProject: event.projectLink?.projectName || "",
      description: event.description || `${event.resultSummary.resultStatus} at ${event.name}`,
      status: "published" as const,
      verificationStatus: "verified" as const,
      verifiedBy: auth.user.name,
      verifiedAt: new Date(),
      isPublished: true,
    };

    const ach = existingAch
      ? await Achievement.findByIdAndUpdate(existingAch._id, achPayload, { new: true })
      : await Achievement.create(achPayload);

    if (ach) {
      event.resultSummary.linkedAchievementId = ach._id.toString();
    }
  }

  event.markModified("resultSummary");
  await event.save();

  // Generate participation record + shareable card for each participating member when verified
  if (verified) {
    for (const m of memberships) {
      m.participationResult = event.resultSummary.resultStatus;
      m.achievementVerificationStatus = "verified";
      m.achievementVerifiedBy = auth.user.name;
      m.achievementVerifiedAt = new Date();
      if (event.status === "completed") m.status = "Completed";
      if (!m.shareableCardSlug) {
        const cardSlug = `${slugify(event.name)}-${slugify(m.memberName)}-${eventId.slice(-4)}`;
        await AchievementCard.findOneAndUpdate(
          { shareSlug: cardSlug },
          {
            shareSlug: cardSlug,
            cardType: "hackathon_winner",
            style: "orange_black",
            format: "1080x1080",
            memberId: m.memberId,
            memberName: m.memberName,
            sourceId: eventId,
            title: `${event.name} — ${event.resultSummary.resultStatus}`,
            subtitle: m.role,
            eventOrOrg: event.organizer,
            positionOrRole: event.resultSummary.rank || event.resultSummary.resultStatus || m.role,
            projectTitle: event.projectLink?.projectName || event.name,
            dateLabel: String(event.eventYear || new Date().getFullYear()),
            technologies: event.projectLink?.techStack || [],
            verified: true,
          },
          { upsert: true }
        );
        m.shareableCardSlug = cardSlug;
      }
      await m.save();
    }
  }

  revalidateTag("public-data", "max");
  revalidatePath("/achievements");

  await Promise.all([
    recordEventActivity({
      eventId,
      actorId: auth.user.id,
      actorName: auth.user.name,
      actorRole: "admin",
      activityType: "result_published",
      message: `${auth.user.name} updated results: ${event.resultSummary.resultStatus} (${
        verified ? "Verified" : "Unverified"
      }).`,
    }),
    notifyEventParticipants({
      eventId,
      type: "hackathon_update",
      title: `Result Announced: ${event.name}`,
      message: `${event.name} result updated to ${event.resultSummary.resultStatus}${
        event.resultSummary.rank ? ` (${event.resultSummary.rank})` : ""
      }.`,
    }),
  ]);

  return NextResponse.json({ success: true, data: event.resultSummary });
}
