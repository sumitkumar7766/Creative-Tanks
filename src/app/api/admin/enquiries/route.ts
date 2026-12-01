import { NextRequest, NextResponse } from "next/server";
import { Types } from "mongoose";
import { requireAdminApi } from "@/lib/auth";
import { connectToDatabase, isDbConnected } from "@/lib/mongodb";
import { Enquiry } from "@/models/Enquiry";
import { sanitizeInput, escapeRegex, getClientIp } from "@/lib/rate-limit";
import { logActivity } from "@/lib/activity";

export async function GET(req: NextRequest) {
  const auth = await requireAdminApi(req, "view");
  if ("errorResponse" in auth) return auth.errorResponse;

  try {
    const db = await connectToDatabase();
    if (!db || !isDbConnected()) {
      return NextResponse.json({ success: false, error: "Database unavailable" }, { status: 503 });
    }

    const { searchParams } = new URL(req.url);
    const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10));
    const limit = Math.min(100, Math.max(1, parseInt(searchParams.get("limit") || "20", 10)));
    const search = (searchParams.get("search") || "").trim();
    const status = searchParams.get("status") || "all";
    const service = searchParams.get("service") || "all";
    const source = searchParams.get("source") || "all";
    const budget = searchParams.get("budget") || "all";
    const assignedTo = searchParams.get("assignedTo") || "all";
    const includeArchived = searchParams.get("archived") === "true";
    const dateFrom = searchParams.get("dateFrom");
    const dateTo = searchParams.get("dateTo");

    const filter: Record<string, any> = includeArchived ? {} : { archived: { $ne: true } };

    if (search) {
      const rx = new RegExp(escapeRegex(search), "i");
      filter.$or = [
        { enquiryId: rx },
        { name: rx },
        { email: rx },
        { phone: rx },
        { company: rx },
        { description: rx },
      ];
    }

    if (status && status !== "all") filter.status = status;
    if (service && service !== "all") filter.serviceCategory = service;
    if (source && source !== "all") filter.source = source;
    if (budget && budget !== "all") filter.budget = budget;
    if (assignedTo && assignedTo !== "all") filter.assignedTo = assignedTo;

    if (dateFrom || dateTo) {
      filter.createdAt = {};
      if (dateFrom) filter.createdAt.$gte = new Date(dateFrom);
      if (dateTo) filter.createdAt.$lte = new Date(dateTo);
    }

    const [items, total, newCount] = await Promise.all([
      Enquiry.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      Enquiry.countDocuments(filter),
      Enquiry.countDocuments({ status: "new", archived: { $ne: true } }),
    ]);

    return NextResponse.json({
      success: true,
      data: items,
      meta: { newCount },
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (err) {
    console.error("Enquiries GET error:", err);
    return NextResponse.json({ success: false, error: "Failed to load enquiries" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  const auth = await requireAdminApi(req, "edit");
  if ("errorResponse" in auth) return auth.errorResponse;

  try {
    const db = await connectToDatabase();
    if (!db || !isDbConnected()) {
      return NextResponse.json({ success: false, error: "Database unavailable" }, { status: 503 });
    }

    const body = sanitizeInput(await req.json());
    const { id, status, note, assignedTo, assignedToName, priority, followUpDate, archived } = body;

    if (!id) {
      return NextResponse.json({ success: false, error: "Enquiry ID required" }, { status: 400 });
    }

    const query = Types.ObjectId.isValid(id) ? { _id: id } : { enquiryId: id };
    const updateData: any = {};

    if (status) updateData.status = status;
    if (assignedTo !== undefined) updateData.assignedTo = assignedTo;
    if (assignedToName !== undefined) updateData.assignedToName = assignedToName;
    if (priority) updateData.priority = priority;
    if (followUpDate !== undefined) updateData.followUpDate = followUpDate ? new Date(followUpDate) : null;
    if (typeof archived === "boolean") updateData.archived = archived;

    if (note) {
      updateData.$push = {
        internalNotes: {
          note: String(note).trim(),
          author: auth.user.name,
          followUp: followUpDate ? new Date(followUpDate) : undefined,
          createdAt: new Date(),
        },
      };
    }

    const updated = await Enquiry.findOneAndUpdate(query, updateData, { new: true });
    if (!updated) {
      return NextResponse.json({ success: false, error: "Enquiry not found" }, { status: 404 });
    }

    await logActivity({
      user: auth.user,
      action: status ? "enquiry_status_updated" : "enquiry_updated",
      entityType: "enquiry",
      entityId: updated._id.toString(),
      details: `Updated enquiry ${updated.enquiryId} (${updated.name})${status ? ` -> ${status}` : ""}`,
      ip: getClientIp(req),
    });

    return NextResponse.json({ success: true, data: updated });
  } catch (err) {
    return NextResponse.json({ success: false, error: "Failed to update enquiry" }, { status: 500 });
  }
}
