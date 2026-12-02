import { NextRequest, NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { requireAdminApi } from "@/lib/auth";
import { connectToDatabase, isDbConnected } from "@/lib/mongodb";
import { Testimonial } from "@/models/Testimonial";
import { sendPortalNotification } from "@/lib/project-progress";
import { logActivity } from "@/lib/activity";
import { sanitizeInput, getClientIp } from "@/lib/rate-limit";

export async function GET(req: NextRequest) {
  const auth = await requireAdminApi(req, "view");
  if ("errorResponse" in auth) return auth.errorResponse;

  try {
    const db = await connectToDatabase();
    if (!db || !isDbConnected()) {
      return NextResponse.json({ success: false, error: "Database unavailable" }, { status: 503 });
    }
    const { searchParams } = new URL(req.url);
    const tab = searchParams.get("tab") || "all";

    const filter: Record<string, any> = {};
    if (tab === "pending") filter.status = "pending";
    else if (tab === "approved") {
      filter.status = "approved";
      filter.isApproved = true;
    } else if (tab === "published") {
      filter.isPublished = true;
      filter.isApproved = true;
    } else if (tab === "rejected") {
      filter.status = "rejected";
    } else if (tab === "hidden") {
      filter.visibilityStatus = "hidden";
    }

    const reviews = await Testimonial.find(filter).sort({ createdAt: -1 }).lean();
    return NextResponse.json({ success: true, data: reviews });
  } catch {
    return NextResponse.json({ success: false, error: "Failed to load reviews" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  const auth = await requireAdminApi(req, "publish");
  if ("errorResponse" in auth) return auth.errorResponse;

  try {
    const db = await connectToDatabase();
    if (!db || !isDbConnected()) {
      return NextResponse.json({ success: false, error: "Database unavailable" }, { status: 503 });
    }

    const body = sanitizeInput(await req.json());
    const id = String(body.id || "");
    const action = String(body.action || "");
    const doc = await Testimonial.findById(id);
    if (!doc) {
      return NextResponse.json({ success: false, error: "Review not found" }, { status: 404 });
    }

    // Preserve original submission before any formatting adjustment
    if (!doc.originalSubmission?.testimonial) {
      doc.originalSubmission = {
        testimonial: doc.testimonial,
        rating: doc.rating,
        submittedAt: doc.createdAt,
      };
    }

    if (action === "approve") {
      doc.status = "approved";
      doc.visibilityStatus = "approved";
      doc.isApproved = true;
    } else if (action === "publish") {
      doc.status = "approved";
      doc.visibilityStatus = "published";
      doc.isApproved = true;
      doc.isPublished = true;
    } else if (action === "unpublish") {
      doc.isPublished = false;
      doc.visibilityStatus = "approved";
    } else if (action === "hide") {
      doc.isPublished = false;
      doc.visibilityStatus = "hidden";
    } else if (action === "reject") {
      doc.status = "rejected";
      doc.visibilityStatus = "rejected";
      doc.isApproved = false;
      doc.isPublished = false;
    } else if (action === "feature") {
      doc.isFeatured = !doc.isFeatured;
    } else if (action === "request_revision") {
      doc.revisionNote = String(body.note || "Revision requested");
    } else if (action === "edit_formatting") {
      if (body.testimonial) doc.testimonial = String(body.testimonial);
      if (body.designation) doc.designation = String(body.designation);
    }

    if (body.moderationNote !== undefined) doc.moderationNote = String(body.moderationNote);
    doc.moderationHistory.push({
      action,
      actor: auth.user.name,
      note: body.note || body.moderationNote || "",
      createdAt: new Date(),
    });

    await doc.save();
    revalidateTag("public-data", "max");
    revalidatePath("/", "layout");

    if (doc.clientId && ["approve", "publish", "reject", "request_revision"].includes(action)) {
      await sendPortalNotification({
        recipientType: "client",
        recipientId: doc.clientId,
        type: "review_requested",
        title: `Project Review ${action === "publish" ? "Published" : action}`,
        message: `Your review for ${doc.projectReference || "your project"} has been updated (${action}).`,
        link: doc.projectId ? `/client/projects/${doc.projectId}` : "/client/dashboard",
        entityType: "review",
        entityId: doc._id.toString(),
      });
    }

    await logActivity({
      user: auth.user,
      action: `review_${action}`,
      entityType: "review",
      entityId: doc._id.toString(),
      details: `Moderated review by ${doc.clientName}: ${action}`,
      ip: getClientIp(req),
    });

    return NextResponse.json({ success: true, data: doc });
  } catch {
    return NextResponse.json({ success: false, error: "Moderation update failed" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  // Bulk review management — requires explicit confirmation
  const auth = await requireAdminApi(req, "publish");
  if ("errorResponse" in auth) return auth.errorResponse;

  try {
    const db = await connectToDatabase();
    if (!db || !isDbConnected()) {
      return NextResponse.json({ success: false, error: "Database unavailable" }, { status: 503 });
    }

    const body = sanitizeInput(await req.json());
    const ids: string[] = Array.isArray(body.ids) ? body.ids : [];
    const action = String(body.action || "");
    const confirmBulk = Boolean(body.confirmBulk);

    if (ids.length === 0) {
      return NextResponse.json({ success: false, error: "No reviews selected" }, { status: 400 });
    }
    if (!confirmBulk) {
      return NextResponse.json(
        { success: false, error: "Explicit bulk confirmation is required" },
        { status: 400 }
      );
    }

    const update: Record<string, any> = {};
    if (action === "approve") {
      update.status = "approved";
      update.visibilityStatus = "approved";
      update.isApproved = true;
    } else if (action === "publish") {
      update.status = "approved";
      update.visibilityStatus = "published";
      update.isApproved = true;
      update.isPublished = true;
    } else if (action === "unpublish") {
      update.isPublished = false;
      update.visibilityStatus = "approved";
    } else if (action === "hide") {
      update.isPublished = false;
      update.visibilityStatus = "hidden";
    } else if (action === "reject") {
      update.status = "rejected";
      update.visibilityStatus = "rejected";
      update.isApproved = false;
      update.isPublished = false;
    } else {
      return NextResponse.json({ success: false, error: "Invalid bulk action" }, { status: 400 });
    }

    const result = await Testimonial.updateMany(
      { _id: { $in: ids } },
      {
        $set: update,
        $push: {
          moderationHistory: {
            action: `bulk_${action}`,
            actor: auth.user.name,
            note: "Confirmed bulk moderation",
            createdAt: new Date(),
          },
        },
      }
    );

    revalidateTag("public-data", "max");
    revalidatePath("/", "layout");

    await logActivity({
      user: auth.user,
      action: `reviews_bulk_${action}`,
      entityType: "review",
      entityId: ids.join(","),
      details: `Bulk ${action} on ${result.modifiedCount} reviews`,
      ip: getClientIp(req),
    });

    return NextResponse.json({
      success: true,
      message: `Successfully applied "${action}" to ${result.modifiedCount} reviews.`,
      data: { modifiedCount: result.modifiedCount },
    });
  } catch {
    return NextResponse.json({ success: false, error: "Bulk moderation failed" }, { status: 500 });
  }
}
