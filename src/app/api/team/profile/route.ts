import { NextRequest, NextResponse } from "next/server";
import { requireTeamApi } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { TeamMember } from "@/models/TeamMember";
import { sanitizeInput } from "@/lib/rate-limit";

export async function GET(req: NextRequest) {
  const auth = await requireTeamApi(req);
  if ("errorResponse" in auth) return auth.errorResponse;

  await connectToDatabase();
  const profile = await TeamMember.findById(auth.member.id).select("-passwordHash").lean();
  return NextResponse.json({ success: true, data: profile });
}

export async function PATCH(req: NextRequest) {
  const auth = await requireTeamApi(req);
  if ("errorResponse" in auth) return auth.errorResponse;

  await connectToDatabase();
  const body = sanitizeInput(await req.json());
  const allowed: Record<string, any> = {};
  if (body.name) allowed.name = String(body.name).trim();
  if (body.username) allowed.username = String(body.username).trim().toLowerCase();
  if (body.bio !== undefined) allowed.bio = String(body.bio).trim();
  if (body.phone !== undefined) allowed.phone = String(body.phone).trim();
  if (Array.isArray(body.skills)) allowed.skills = body.skills;
  if (Array.isArray(body.technologies)) allowed.technologies = body.technologies;
  if (body.linkedin !== undefined) allowed.linkedin = String(body.linkedin).trim();
  if (body.github !== undefined) allowed.github = String(body.github).trim();
  if (body.portfolioUrl !== undefined) allowed.portfolioUrl = String(body.portfolioUrl).trim();
  if (body.availabilityStatus) allowed.availabilityStatus = body.availabilityStatus;
  if (body.notificationPreferences) allowed.notificationPreferences = body.notificationPreferences;

  const updated = await TeamMember.findByIdAndUpdate(auth.member.id, allowed, { new: true })
    .select("-passwordHash")
    .lean();
  return NextResponse.json({ success: true, data: updated });
}
