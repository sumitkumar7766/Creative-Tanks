import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import { generateUploadSignature } from "@/lib/cloudinary";

const ALLOWED_FOLDERS = new Set([
  "creative-tanks/projects",
  "creative-tanks/achievements",
  "creative-tanks/team",
  "creative-tanks/testimonials",
  "creative-tanks/services",
  "creative-tanks/general",
]);

export async function POST(req: NextRequest) {
  const auth = await requireAdminApi(req, "create");
  if ("errorResponse" in auth) return auth.errorResponse;

  try {
    const body = await req.json().catch(() => ({}));
    const requestedFolder = String(body.folder || "creative-tanks/general");
    const folder = ALLOWED_FOLDERS.has(requestedFolder)
      ? requestedFolder
      : "creative-tanks/general";

    const sigData = generateUploadSignature(folder);
    return NextResponse.json({ success: true, data: sigData });
  } catch {
    return NextResponse.json({ success: false, error: "Signature generation failed" }, { status: 500 });
  }
}
