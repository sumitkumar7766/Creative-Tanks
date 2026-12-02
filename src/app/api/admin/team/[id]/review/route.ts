import { NextRequest, NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { Types } from "mongoose";
import { requireAdminApi } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { TeamMember } from "@/models/TeamMember";
import { sendPortalNotification } from "@/lib/project-progress";
import { logActivity } from "@/lib/activity";
import { sanitizeInput, getClientIp } from "@/lib/rate-limit";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi(req, "publish");
  if ("errorResponse" in auth) return auth.errorResponse;

  const { id } = await context.params;
  if (!Types.ObjectId.isValid(id)) {
    return NextResponse.json({ success: false, error: "Invalid member ID" }, { status: 400 });
  }

  await connectToDatabase();
  const member = await TeamMember.findById(id);
  if (!member) {
    return NextResponse.json({ success: false, error: "Team member not found" }, { status: 404 });
  }

  const body = sanitizeInput(await req.json());
  const decision = body.decision as "approve_all" | "reject";
  const note = String(body.note || "").trim();

  if (decision === "approve_all") {
    member.profileApproved = true;
    member.profileReviewStatus = "approved";
    member.profileReviewNote = note;
    member.isVisible = true;

    const sections = [
      "personal",
      "skills",
      "education",
      "experience",
      "projects",
      "achievements",
      "socialLinks",
    ] as const;
    if (!member.sectionPrivacy) (member as any).sectionPrivacy = {};
    for (const s of sections) {
      const cur = (member.sectionPrivacy as any)[s] || { visibility: "public" };
      (member.sectionPrivacy as any)[s] = {
        visibility: cur.visibility || "public",
        approvalStatus: "approved",
      };
    }

    for (const arrName of [
      "skillItems",
      "education",
      "experience",
      "profileProjects",
      "profileAchievements",
    ] as const) {
      const list = (member as any)[arrName] || [];
      (member as any)[arrName] = list.map((item: any) => ({
        ...item,
        approvalStatus: item.visibility === "private" ? "pending" : "approved",
      }));
    }
  } else if (decision === "reject") {
    member.profileApproved = false;
    member.profileReviewStatus = "rejected";
    member.profileReviewNote = note || "Please revise profile details and resubmit.";
  } else {
    return NextResponse.json({ success: false, error: "Invalid decision" }, { status: 400 });
  }

  await member.save();
  revalidateTag("public-data", "max");
  revalidatePath("/", "layout");

  await Promise.all([
    sendPortalNotification({
      recipientType: "team",
      recipientId: id,
      type: "system",
      title:
        decision === "approve_all"
          ? "Your Public Profile Was Approved!"
          : "Profile Update Requires Changes",
      message:
        decision === "approve_all"
          ? `Your profile is now live at /team/${member.username || ""}`
          : member.profileReviewNote || "Admin requested revisions.",
      link: "/team/profile",
      entityType: "team",
      entityId: id,
    }),
    logActivity({
      user: auth.user,
      action: `team_profile_${decision}`,
      entityType: "team",
      entityId: id,
      details: `${decision} profile for ${member.name}`,
      ip: getClientIp(req),
    }),
  ]);

  const safe = member.toObject();
  delete (safe as any).passwordHash;
  return NextResponse.json({ success: true, data: safe });
}
