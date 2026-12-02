import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { Event } from "@/models/Event";
import { EventCollaboration } from "@/models/EventCollaboration";
import {
  isValidObjectId,
  recordEventActivity,
  notifyEventParticipants,
} from "@/lib/event-access";
import { sanitizeInput } from "@/lib/rate-limit";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ eventId: string }> }
) {
  const auth = await requireAdminApi(req, "edit");
  if ("errorResponse" in auth) return auth.errorResponse;

  const { eventId } = await context.params;
  if (!isValidObjectId(eventId)) {
    return NextResponse.json({ success: false, error: "Invalid event ID" }, { status: 400 });
  }

  await connectToDatabase();
  const event = await Event.findById(eventId).lean();
  if (!event) {
    return NextResponse.json({ success: false, error: "Event not found" }, { status: 404 });
  }

  const body = sanitizeInput(await req.json());
  if (!body.message || String(body.message).trim().length < 1) {
    return NextResponse.json({ success: false, error: "Message is required." }, { status: 400 });
  }

  const item = await EventCollaboration.create({
    eventId,
    kind: body.kind || "discussion",
    title: body.title || "",
    message: String(body.message).trim(),
    authorId: auth.user.id,
    authorName: auth.user.name,
    authorRole: "admin",
    mentions: Array.isArray(body.mentions) ? body.mentions : [],
    attachments: Array.isArray(body.attachments) ? body.attachments : [],
    relatedTaskId: body.relatedTaskId || undefined,
    visibility: body.visibility === "internal_admin" ? "internal_admin" : "team",
    isPinned: Boolean(body.isPinned),
    meetingDate: body.meetingDate || undefined,
    meetingLink: body.meetingLink || undefined,
    attendees: Array.isArray(body.attendees) ? body.attendees : [],
    decisions: Array.isArray(body.decisions) ? body.decisions : [],
    actionItems: Array.isArray(body.actionItems) ? body.actionItems : [],
  });

  if (item.visibility === "team") {
    await notifyEventParticipants({
      eventId,
      type: "hackathon_update",
      title:
        item.kind === "announcement"
          ? `Event Announcement: ${event.name}`
          : item.kind === "meeting"
          ? `Meeting Scheduled: ${item.title || event.name}`
          : `New Event Discussion: ${event.name}`,
      message: `${auth.user.name}: ${item.message.slice(0, 100)}`,
    });
  }

  if (item.kind === "meeting") {
    await recordEventActivity({
      eventId,
      actorId: auth.user.id,
      actorName: auth.user.name,
      actorRole: "admin",
      activityType: "meeting_logged",
      message: `${auth.user.name} created meeting record "${item.title || "Team Sync"}".`,
    });
  }

  return NextResponse.json({ success: true, data: item }, { status: 201 });
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ eventId: string }> }
) {
  const auth = await requireAdminApi(req, "edit");
  if ("errorResponse" in auth) return auth.errorResponse;

  const { eventId } = await context.params;
  const body = sanitizeInput(await req.json());
  if (!body.itemId || !isValidObjectId(body.itemId)) {
    return NextResponse.json({ success: false, error: "Invalid itemId" }, { status: 400 });
  }

  await connectToDatabase();
  const item = await EventCollaboration.findOne({ _id: body.itemId, eventId });
  if (!item) {
    return NextResponse.json({ success: false, error: "Item not found" }, { status: 404 });
  }

  if (typeof body.isPinned === "boolean") item.isPinned = body.isPinned;
  if (Array.isArray(body.actionItems)) item.actionItems = body.actionItems;
  if (Array.isArray(body.decisions)) item.decisions = body.decisions;
  await item.save();

  return NextResponse.json({ success: true, data: item });
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ eventId: string }> }
) {
  const auth = await requireAdminApi(req, "delete");
  if ("errorResponse" in auth) return auth.errorResponse;

  const { eventId } = await context.params;
  const { searchParams } = new URL(req.url);
  const itemId = searchParams.get("itemId") || "";
  if (!isValidObjectId(itemId)) {
    return NextResponse.json({ success: false, error: "Invalid itemId" }, { status: 400 });
  }

  await connectToDatabase();
  await EventCollaboration.findOneAndDelete({ _id: itemId, eventId });
  return NextResponse.json({ success: true });
}
