import { NextRequest, NextResponse } from "next/server";
import { getSessionUser, getTeamSessionUser, getClientSessionUser } from "@/lib/auth";
import { getCloudinaryInstance, isCloudinaryConfigured } from "@/lib/cloudinary";

function parseCloudinaryUrl(rawUrl: string): {
  resourceType: "image" | "raw" | "video";
  deliveryType: string;
  publicId: string;
  format: string;
} | null {
  try {
    const u = new URL(rawUrl);
    if (!u.hostname.endsWith("cloudinary.com")) return null;
    // Pattern: /<cloudName>/<resourceType>/<deliveryType>/<optional transformations & v12345>/<publicId>.<ext>
    const parts = u.pathname.split("/").filter(Boolean);
    if (parts.length < 4) return null;

    const resourceType = (parts[1] === "raw" || parts[1] === "video" ? parts[1] : "image") as
      | "image"
      | "raw"
      | "video";
    const deliveryType = parts[2] || "upload";

    // Find version segment (e.g., v1796531200) or start after deliveryType
    let rest = parts.slice(3);
    const vIdx = rest.findIndex((seg) => /^v\d+$/.test(seg));
    if (vIdx >= 0) {
      rest = rest.slice(vIdx + 1);
    }
    if (rest.length === 0) return null;

    const joined = rest.join("/");
    const lastDot = joined.lastIndexOf(".");
    if (lastDot <= 0) {
      return { resourceType, deliveryType, publicId: joined, format: "" };
    }
    return {
      resourceType,
      deliveryType,
      publicId: joined.slice(0, lastDot),
      format: joined.slice(lastDot + 1).toLowerCase(),
    };
  } catch {
    return null;
  }
}

function extractDriveFileId(rawUrl: string): string | null {
  try {
    const u = new URL(rawUrl);
    if (!u.hostname.includes("drive.google.com")) return null;
    const match = u.pathname.match(/\/file\/d\/([^/]+)/);
    if (match?.[1]) return match[1];
    return u.searchParams.get("id");
  } catch {
    return null;
  }
}

function sanitizeFileName(name: string, fallbackExt: string): string {
  const clean = name.replace(/[^a-zA-Z0-9._ -]/g, "_").trim() || "document";
  if (fallbackExt && !clean.toLowerCase().endsWith(`.${fallbackExt.toLowerCase()}`)) {
    return `${clean}.${fallbackExt}`;
  }
  return clean;
}

export async function GET(req: NextRequest) {
  const [adminUser, teamUser, clientUser] = await Promise.all([
    getSessionUser(),
    getTeamSessionUser(),
    getClientSessionUser(),
  ]);

  if (!adminUser && !teamUser && !clientUser) {
    return NextResponse.json({ success: false, error: "Authentication required" }, { status: 401 });
  }

  const rawUrl = req.nextUrl.searchParams.get("url") || "";
  const requestedName = req.nextUrl.searchParams.get("name") || "document";
  const isDownload =
    req.nextUrl.searchParams.get("download") === "1" ||
    req.nextUrl.searchParams.get("download") === "true";

  let parsedUrl: URL;
  try {
    parsedUrl = new URL(rawUrl);
  } catch {
    return NextResponse.json({ success: false, error: "Invalid file URL" }, { status: 400 });
  }

  if (parsedUrl.protocol !== "https:" && parsedUrl.protocol !== "http:") {
    return NextResponse.json({ success: false, error: "Unsupported URL protocol" }, { status: 400 });
  }

  const host = parsedUrl.hostname.toLowerCase();
  if (host === "localhost" || host === "127.0.0.1" || host.startsWith("192.168.") || host.startsWith("10.")) {
    return NextResponse.json({ success: false, error: "Blocked host" }, { status: 403 });
  }

  // Handle Google Drive download redirect cleanly
  const driveId = extractDriveFileId(rawUrl);
  if (driveId) {
    const target = isDownload
      ? `https://drive.google.com/uc?export=download&id=${encodeURIComponent(driveId)}`
      : `https://drive.google.com/file/d/${encodeURIComponent(driveId)}/preview`;
    return NextResponse.redirect(target);
  }

  // Handle Cloudinary URLs (with signed fallback for blocked PDFs/docs)
  const cldMeta = parseCloudinaryUrl(rawUrl);
  let upstreamRes = await fetch(rawUrl);

  if (!upstreamRes.ok && cldMeta && isCloudinaryConfigured()) {
    const cld = getCloudinaryInstance();
    const signedUrl = cld.utils.private_download_url(
      cldMeta.resourceType === "raw" && cldMeta.format
        ? `${cldMeta.publicId}.${cldMeta.format}`
        : cldMeta.publicId,
      cldMeta.resourceType === "raw" ? "" : cldMeta.format,
      {
        resource_type: cldMeta.resourceType,
        type: cldMeta.deliveryType,
        attachment: isDownload,
      }
    );
    upstreamRes = await fetch(signedUrl);
  }

  if (!upstreamRes.ok || !upstreamRes.body) {
    return NextResponse.json(
      { success: false, error: `Could not retrieve file (status ${upstreamRes.status})` },
      { status: 502 }
    );
  }

  const ext = cldMeta?.format || parsedUrl.pathname.split(".").pop()?.toLowerCase() || "";
  const contentType =
    upstreamRes.headers.get("content-type") ||
    (ext === "pdf" ? "application/pdf" : "application/octet-stream");
  const safeName = sanitizeFileName(requestedName, ext);

  const headers = new Headers();
  headers.set("Content-Type", contentType);
  headers.set(
    "Content-Disposition",
    `${isDownload ? "attachment" : "inline"}; filename="${safeName}"`
  );
  headers.set("Cache-Control", "private, max-age=300");

  return new NextResponse(upstreamRes.body, {
    status: 200,
    headers,
  });
}
