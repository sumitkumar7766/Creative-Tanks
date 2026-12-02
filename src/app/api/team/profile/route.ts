import { NextRequest, NextResponse } from "next/server";
import { requireTeamApi } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { TeamMember } from "@/models/TeamMember";
import { computeProfileCompletion } from "@/lib/team-profile";
import { sendPortalNotification } from "@/lib/project-progress";
import { logActivity } from "@/lib/activity";
import { sanitizeInput } from "@/lib/rate-limit";

function sanitizeItemsPending<T extends Record<string, any>>(
  items: any[],
  existingItems: any[] = []
): T[] {
  const existingMap = new Map(existingItems.map((i: any) => [i.id, i]));
  return items.map((item) => {
    const prev: any = existingMap.get(item.id);
    const vis = item.visibility === "private" ? "private" : "public";
    // Preserve "approved" only if item existed, was approved, and core fields weren't altered;
    // otherwise require admin approval for public items
    const unchangedApproved =
      prev &&
      prev.approvalStatus === "approved" &&
      JSON.stringify({ ...prev, visibility: undefined, approvalStatus: undefined, _id: undefined }) ===
        JSON.stringify({ ...item, visibility: undefined, approvalStatus: undefined, _id: undefined });

    return {
      ...item,
      visibility: vis,
      approvalStatus: vis === "private" ? "pending" : unchangedApproved ? "approved" : "pending",
    } as T;
  });
}

export async function GET(req: NextRequest) {
  const auth = await requireTeamApi(req);
  if ("errorResponse" in auth) return auth.errorResponse;

  await connectToDatabase();
  const profile = await TeamMember.findById(auth.member.id).select("-passwordHash").lean();
  if (!profile) {
    return NextResponse.json({ success: false, error: "Profile not found" }, { status: 404 });
  }
  const completion = computeProfileCompletion(profile);
  return NextResponse.json({
    success: true,
    data: { ...profile, profileCompletion: completion },
  });
}

export async function PATCH(req: NextRequest) {
  const auth = await requireTeamApi(req);
  if ("errorResponse" in auth) return auth.errorResponse;

  await connectToDatabase();
  const existing = await TeamMember.findById(auth.member.id);
  if (!existing) {
    return NextResponse.json({ success: false, error: "Profile not found" }, { status: 404 });
  }

  const body = sanitizeInput(await req.json());

  // Validate username uniqueness
  if (body.username !== undefined) {
    const cleanUsername = String(body.username)
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9-_]/g, "");
    if (cleanUsername) {
      const conflict = await TeamMember.findOne({
        username: cleanUsername,
        _id: { $ne: existing._id },
      }).lean();
      if (conflict) {
        return NextResponse.json(
          { success: false, error: `Username "${cleanUsername}" is already taken.` },
          { status: 409 }
        );
      }
      existing.username = cleanUsername;
    }
  }

  if (body.name && String(body.name).trim().length >= 2) {
    existing.name = String(body.name).trim();
  }
  if (body.designation && String(body.designation).trim().length >= 2) {
    existing.designation = String(body.designation).trim();
  }
  if (body.role !== undefined) existing.role = String(body.role).trim();
  if (body.location !== undefined) existing.location = String(body.location).trim();
  if (body.experienceLevel) existing.experienceLevel = body.experienceLevel;
  if (body.specialization !== undefined) existing.specialization = String(body.specialization).trim();
  if (body.avatar) existing.avatar = String(body.avatar).trim();
  if (body.bio !== undefined) existing.bio = String(body.bio).trim();
  if (body.phone !== undefined) existing.phone = String(body.phone).trim();

  if (Array.isArray(body.skills)) existing.skills = body.skills;
  if (Array.isArray(body.technologies)) existing.technologies = body.technologies;
  if (Array.isArray(body.programmingLanguages)) {
    existing.programmingLanguages = body.programmingLanguages;
  }
  if (Array.isArray(body.frameworks)) existing.frameworks = body.frameworks;
  if (Array.isArray(body.tools)) existing.tools = body.tools;
  if (Array.isArray(body.softSkills)) existing.softSkills = body.softSkills;

  if (Array.isArray(body.skillItems)) {
    existing.skillItems = sanitizeItemsPending(body.skillItems, existing.skillItems || []);
  }
  if (Array.isArray(body.education)) {
    existing.education = sanitizeItemsPending(body.education, existing.education || []);
  }
  if (Array.isArray(body.experience)) {
    existing.experience = sanitizeItemsPending(body.experience, existing.experience || []);
  }
  if (Array.isArray(body.profileProjects)) {
    existing.profileProjects = sanitizeItemsPending(
      body.profileProjects,
      existing.profileProjects || []
    );
  }
  if (Array.isArray(body.profileAchievements)) {
    existing.profileAchievements = sanitizeItemsPending(
      body.profileAchievements,
      existing.profileAchievements || []
    );
  }

  if (body.linkedin !== undefined) existing.linkedin = String(body.linkedin).trim();
  if (body.github !== undefined) existing.github = String(body.github).trim();
  if (body.portfolioUrl !== undefined) existing.portfolioUrl = String(body.portfolioUrl).trim();
  if (body.twitter !== undefined) existing.twitter = String(body.twitter).trim();
  if (body.instagram !== undefined) existing.instagram = String(body.instagram).trim();
  if (Array.isArray(body.otherSocials)) existing.otherSocials = body.otherSocials;

  if (body.availabilityLabel) {
    existing.availabilityLabel = body.availabilityLabel;
    existing.availabilityStatus =
      body.availabilityLabel === "Available" || body.availabilityLabel === "Open to Collaboration"
        ? "available"
        : body.availabilityLabel === "Busy"
        ? "busy"
        : "offline";
  } else if (body.availabilityStatus) {
    existing.availabilityStatus = body.availabilityStatus;
  }
  if (Array.isArray(body.preferredWorkAreas)) existing.preferredWorkAreas = body.preferredWorkAreas;
  if (body.notificationPreferences) existing.notificationPreferences = body.notificationPreferences;

  if (body.sectionPrivacy && typeof body.sectionPrivacy === "object") {
    if (!existing.sectionPrivacy) {
      (existing as any).sectionPrivacy = {};
    }
    const sections = [
      "personal",
      "skills",
      "education",
      "experience",
      "projects",
      "achievements",
      "socialLinks",
    ] as const;
    for (const s of sections) {
      const incoming = body.sectionPrivacy[s];
      if (incoming) {
        const cur = (existing.sectionPrivacy as any)?.[s] || {
          visibility: "public",
          approvalStatus: "pending",
        };
        (existing.sectionPrivacy as any)[s] = {
          visibility: incoming.visibility === "private" ? "private" : "public",
          // Member cannot self-approve a section
          approvalStatus: cur.approvalStatus === "approved" ? "approved" : "pending",
        };
      }
    }
    existing.markModified("sectionPrivacy");
  }

  // Submitting public updates sets profileReviewStatus to pending for Admin review
  if (body.submitForApproval) {
    existing.profileReviewStatus = "pending";
    existing.profileApproved = false;
  }

  existing.profileCompletion = computeProfileCompletion(existing);
  await existing.save();

  if (body.submitForApproval) {
    await Promise.all([
      sendPortalNotification({
        recipientType: "admin",
        type: "approval_requested",
        title: `Profile Review Requested: ${existing.name}`,
        message: `${existing.name} updated their public profile (${existing.profileCompletion}% complete) and requested Admin approval.`,
        link: "/admin/team",
        entityType: "team_member",
        entityId: existing._id.toString(),
      }),
      logActivity({
        user: {
          id: existing._id.toString(),
          email: existing.email || "",
          role: "team_member",
        },
        action: "profile_review_requested",
        entityType: "team_member",
        entityId: existing._id.toString(),
        details: `${existing.name} submitted their public profile for Admin approval (${existing.profileCompletion}% complete).`,
      }),
    ]);
  }

  const safeObj = existing.toObject();
  delete (safeObj as any).passwordHash;
  return NextResponse.json({
    success: true,
    message: body.submitForApproval
      ? "Profile saved and submitted for Admin approval!"
      : "Profile changes saved!",
    data: safeObj,
  });
}
