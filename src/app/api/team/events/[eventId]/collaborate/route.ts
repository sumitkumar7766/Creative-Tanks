import { NextRequest, NextResponse } from "next/server";
import { requireTeamApi } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { Event } from "@/models/Event";
import { EventCollaboration } from "@/models/EventCollaboration";
import {
  getMemberEventAccess,
  recordEventActivity,
  notifyEventParticipants,
} from "@/lib/event-access";
import { sanitizeInput } from "@/lib/rate-limit";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ eventId: string }> }
) {
  const auth = await requireTeamApi(req);
  if ("errorResponse" in auth) return auth.errorResponse;

  const { eventId } = await context.params;
  await connectToDatabase();

  const membership = await getMemberEventAccess(eventId, auth.member.id, false);
  if (!membership) {
    return NextResponse.json({ success: false, error: "Event access denied." }, { status: 403 });
  }

  const body = sanitizeInput(await req.json());
  if (!body.message || String(body.message).trim().length < 1) {
    return NextResponse.json({ success: false, error: "Message is required." }, { status: 400 });
  }

  const kind = body.kind === "announcement" ? "announcement" : body.kind === "meeting" ? "meeting" : "discussion";
  if (
    kind === "announcement" &&
    !membership.isTeamLeader &&
    !membership.isCoordinator &&
    !membership.permissions?.canPostAnnouncements
  ) {
    return NextResponse.json(
      { success: false, error: "Only Team Leaders or authorized Coordinators can post announcements." },
      { status: 403 }
    );
  }

  const event = await Event.findById(eventId).select("name").lean();
  const post = await EventCollaboration.create({
    eventId,
    kind,
    title: body.title || "",
    message: String(body.message).trim(),
    authorId: auth.member.id,
    authorName: auth.member.name,
    authorRole: "team",
    mentions: Array.isArray(body.mentions) ? body.mentions : [],
    attachments: Array.isArray(body.attachments) ? body.attachments : [],
    relatedTaskId: body.relatedTaskId || undefined,
    visibility: "team",
    meetingDate: body.meetingDate || undefined,
    meetingLink: body.meetingLink || undefined,
    decisions: Array.isArray(body.decisions) ? body.decisions : [],
    actionItems: Array.isArray(body.actionItems) ? body.actionItems : [],
  });

  await Promise.all([
    recordEventActivity({
      eventId,
      actorId: auth.member.id,
      actorName: auth.member.name,
      actorRole: "team",
      activityType: kind === "announcement" ? "announcement_posted" : "discussion_posted",
      message: `${auth.member.name} posted in ${kind}: "${post.message.slice(0, 60)}"`,
    }),
    notifyEventParticipants({
      eventId,
      excludeMemberId: auth.member.id,
      includeAdmins: true,
      type: "hackathon_update",
      title: `${kind === "announcement" ? "Announcement" : "Discussion"}: ${event?.name || "Event"}`,
      message: `${auth.member.name}: ${post.message.slice(0, 90)}`,
    }),
  ]);

  return NextResponse.json({ success: true, data: post }, { status: 201 });
}
