import { NextRequest, NextResponse } from "next/server";
import { Types } from "mongoose";
import { requireAdminApi } from "@/lib/auth";
import { connectToDatabase, isDbConnected } from "@/lib/mongodb";
import { Enquiry } from "@/models/Enquiry";
import { sanitizeInput, getClientIp } from "@/lib/rate-limit";
import { logActivity } from "@/lib/activity";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi(req, "view");
  if ("errorResponse" in auth) return auth.errorResponse;

  const { id } = await context.params;
  try {
    const db = await connectToDatabase();
    if (!db || !isDbConnected()) {
      return NextResponse.json({ success: false, error: "Database unavailable" }, { status: 503 });
    }

    const query = Types.ObjectId.isValid(id) ? { _id: id } : { enquiryId: id };
    const doc = await Enquiry.findOne(query).lean();
    if (!doc) {
      return NextResponse.json({ success: false, error: "Enquiry not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true, data: doc });
  } catch {
    return NextResponse.json({ success: false, error: "Failed to load enquiry" }, { status: 500 });
  }
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi(req, "edit");
  if ("errorResponse" in auth) return auth.errorResponse;

  const { id } = await context.params;
  try {
    const db = await connectToDatabase();
    if (!db || !isDbConnected()) {
      return NextResponse.json({ success: false, error: "Database unavailable" }, { status: 503 });
    }

    const body = sanitizeInput(await req.json());
    const query = Types.ObjectId.isValid(id) ? { _id: id } : { enquiryId: id };
    const update: any = {};

    if (body.status) update.status = body.status;
    if (body.priority) update.priority = body.priority;
    if (body.assignedTo !== undefined) update.assignedTo = body.assignedTo;
    if (body.assignedToName !== undefined) update.assignedToName = body.assignedToName;
    if (body.followUpDate !== undefined) {
      update.followUpDate = body.followUpDate ? new Date(body.followUpDate) : null;
    }
    if (typeof body.archived === "boolean") update.archived = body.archived;
    if (typeof body.estimatedPrice === "number") update.estimatedPrice = body.estimatedPrice;

    if (body.note) {
      update.$push = {
        internalNotes: {
          note: String(body.note).trim(),
          author: auth.user.name,
          followUp: body.followUpDate ? new Date(body.followUpDate) : undefined,
          createdAt: new Date(),
        },
      };
    }

    const updated = await Enquiry.findOneAndUpdate(query, update, { new: true });
    if (!updated) {
      return NextResponse.json({ success: false, error: "Enquiry not found" }, { status: 404 });
    }

    await logActivity({
      user: auth.user,
      action: "enquiry_updated",
      entityType: "enquiry",
      entityId: updated._id.toString(),
      details: `Updated enquiry ${updated.enquiryId} (${updated.status})`,
      ip: getClientIp(req),
    });

    return NextResponse.json({ success: true, data: updated });
  } catch {
    return NextResponse.json({ success: false, error: "Failed to update enquiry" }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi(req, "delete");
  if ("errorResponse" in auth) return auth.errorResponse;

  const { id } = await context.params;
  try {
    const db = await connectToDatabase();
    if (!db || !isDbConnected()) {
      return NextResponse.json({ success: false, error: "Database unavailable" }, { status: 503 });
    }

    const query = Types.ObjectId.isValid(id) ? { _id: id } : { enquiryId: id };
    const deleted = await Enquiry.findOneAndDelete(query);
    if (!deleted) {
      return NextResponse.json({ success: false, error: "Enquiry not found" }, { status: 404 });
    }

    await logActivity({
      user: auth.user,
      action: "enquiry_deleted",
      entityType: "enquiry",
      entityId: deleted._id.toString(),
      details: `Deleted enquiry ${deleted.enquiryId}`,
      ip: getClientIp(req),
    });

    return NextResponse.json({ success: true, message: "Deleted" });
  } catch {
    return NextResponse.json({ success: false, error: "Delete failed" }, { status: 500 });
  }
}
