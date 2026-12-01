import { NextRequest, NextResponse } from "next/server";
import { Types } from "mongoose";
import { requireAdminApi } from "@/lib/auth";
import { connectToDatabase, isDbConnected } from "@/lib/mongodb";
import { MediaAsset } from "@/models/MediaAsset";
import { findMediaUsageReferences, deleteFromCloudinary } from "@/lib/cloudinary";
import { sanitizeInput, getClientIp } from "@/lib/rate-limit";
import { logActivity } from "@/lib/activity";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi(req, "edit");
  if ("errorResponse" in auth) return auth.errorResponse;

  const { id } = await context.params;
  if (!Types.ObjectId.isValid(id)) {
    return NextResponse.json({ success: false, error: "Invalid asset ID" }, { status: 400 });
  }

  try {
    const db = await connectToDatabase();
    if (!db || !isDbConnected()) {
      return NextResponse.json({ success: false, error: "Database unavailable" }, { status: 503 });
    }

    const body = sanitizeInput(await req.json());
    const update: any = {};
    if (body.altText !== undefined) update.altText = String(body.altText);
    if (body.secureUrl !== undefined) update.secureUrl = String(body.secureUrl);
    if (body.filename !== undefined) update.filename = String(body.filename);
    if (Array.isArray(body.tags)) update.tags = body.tags;

    const updated = await MediaAsset.findByIdAndUpdate(id, update, { new: true });
    if (!updated) {
      return NextResponse.json({ success: false, error: "Media asset not found" }, { status: 404 });
    }

    await logActivity({
      user: auth.user,
      action: "media_updated",
      entityType: "media",
      entityId: id,
      details: `Updated media asset ${updated.filename}`,
      ip: getClientIp(req),
    });

    return NextResponse.json({ success: true, data: updated });
  } catch {
    return NextResponse.json({ success: false, error: "Update failed" }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi(req, "delete");
  if ("errorResponse" in auth) return auth.errorResponse;

  const { id } = await context.params;
  if (!Types.ObjectId.isValid(id)) {
    return NextResponse.json({ success: false, error: "Invalid asset ID" }, { status: 400 });
  }

  try {
    const db = await connectToDatabase();
    if (!db || !isDbConnected()) {
      return NextResponse.json({ success: false, error: "Database unavailable" }, { status: 503 });
    }

    const asset = await MediaAsset.findById(id);
    if (!asset) {
      return NextResponse.json({ success: false, error: "Asset not found" }, { status: 404 });
    }

    // Protect assets referenced by published content
    const refs = await findMediaUsageReferences(asset.secureUrl);
    if (refs.length > 0) {
      return NextResponse.json(
        {
          success: false,
          error: `Cannot delete media asset because it is referenced by: ${refs.join(", ")}`,
          references: refs,
        },
        { status: 409 }
      );
    }

    await deleteFromCloudinary(asset.publicId, asset.resourceType as any);
    await MediaAsset.findByIdAndDelete(id);

    await logActivity({
      user: auth.user,
      action: "media_deleted",
      entityType: "media",
      entityId: id,
      details: `Deleted media asset ${asset.filename}`,
      ip: getClientIp(req),
    });

    return NextResponse.json({ success: true, message: "Asset deleted" });
  } catch {
    return NextResponse.json({ success: false, error: "Delete failed" }, { status: 500 });
  }
}
