import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import { connectToDatabase, isDbConnected } from "@/lib/mongodb";
import { MediaAsset } from "@/models/MediaAsset";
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
    const folder = searchParams.get("folder") || "all";
    const resourceType = searchParams.get("type") || "all";
    const search = (searchParams.get("search") || "").trim();

    const filter: Record<string, any> = {};
    if (folder !== "all") {
      filter.folder = new RegExp(escapeRegex(folder), "i");
    }
    if (resourceType !== "all") {
      filter.resourceType = resourceType;
    }
    if (search) {
      const rx = new RegExp(escapeRegex(search), "i");
      filter.$or = [{ filename: rx }, { publicId: rx }, { altText: rx }, { tags: rx }];
    }

    const items = await MediaAsset.find(filter).sort({ createdAt: -1 }).lean();
    return NextResponse.json({ success: true, data: items });
  } catch {
    return NextResponse.json({ success: false, error: "Failed to load media library" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const auth = await requireAdminApi(req, "create");
  if ("errorResponse" in auth) return auth.errorResponse;

  try {
    const db = await connectToDatabase();
    if (!db || !isDbConnected()) {
      return NextResponse.json({ success: false, error: "Database unavailable" }, { status: 503 });
    }

    const raw = sanitizeInput(await req.json());
    if (!raw.secureUrl || !raw.publicId) {
      return NextResponse.json(
        { success: false, error: "Media URL and publicId are required" },
        { status: 400 }
      );
    }

    const created = await MediaAsset.findOneAndUpdate(
      { publicId: String(raw.publicId) },
      {
        publicId: String(raw.publicId),
        filename: String(raw.filename || "uploaded-asset"),
        secureUrl: String(raw.secureUrl),
        resourceType: raw.resourceType || "image",
        format: String(raw.format || "webp"),
        width: Number(raw.width) || undefined,
        height: Number(raw.height) || undefined,
        bytes: Number(raw.bytes) || undefined,
        altText: String(raw.altText || ""),
        folder: String(raw.folder || "creative-tanks/general"),
        tags: Array.isArray(raw.tags) ? raw.tags : [],
        uploadedBy: auth.user.email,
      },
      { upsert: true, new: true }
    );

    await logActivity({
      user: auth.user,
      action: "media_uploaded",
      entityType: "media",
      entityId: created._id.toString(),
      details: `Added media asset ${created.filename} (${created.folder})`,
      ip: getClientIp(req),
    });

    return NextResponse.json({ success: true, data: created }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ success: false, error: "Failed to save media record" }, { status: 500 });
  }
}
