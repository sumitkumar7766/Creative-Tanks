import { v2 as cloudinary } from "cloudinary";
import { connectToDatabase, isDbConnected } from "./mongodb";
import { Project } from "../models/Project";
import { Achievement } from "../models/Achievement";
import { Service } from "../models/Service";
import { TeamMember } from "../models/TeamMember";
import { Testimonial } from "../models/Testimonial";
import { WebsiteSettings } from "../models/WebsiteSettings";

export function isCloudinaryConfigured(): boolean {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;
  return Boolean(
    cloudName &&
      apiKey &&
      apiSecret &&
      cloudName !== "demo" &&
      apiSecret !== "demo_secret" &&
      !apiSecret.includes("your_cloudinary")
  );
}

export function getCloudinaryInstance() {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true,
  });
  return cloudinary;
}

export function generateUploadSignature(folder: string = "creative-tanks/general") {
  const timestamp = Math.round(Date.now() / 1000);
  const apiSecret = process.env.CLOUDINARY_API_SECRET || "";
  const apiKey = process.env.CLOUDINARY_API_KEY || "";
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME || "";

  if (!isCloudinaryConfigured()) {
    return {
      configured: false,
      timestamp,
      folder,
      cloudName,
      apiKey,
    };
  }

  const cld = getCloudinaryInstance();
  const signature = cld.utils.api_sign_request({ timestamp, folder }, apiSecret);

  return {
    configured: true,
    signature,
    timestamp,
    folder,
    cloudName,
    apiKey,
  };
}

export async function deleteFromCloudinary(
  publicId: string,
  resourceType: "image" | "video" | "raw" = "image"
) {
  if (!isCloudinaryConfigured()) return { deleted: false, reason: "Cloudinary not configured" };
  try {
    const cld = getCloudinaryInstance();
    const res = await cld.uploader.destroy(publicId, { resource_type: resourceType });
    return { deleted: res.result === "ok", result: res };
  } catch (err: any) {
    return { deleted: false, reason: err.message };
  }
}

export async function findMediaUsageReferences(secureUrl: string): Promise<string[]> {
  const refs: string[] = [];
  const db = await connectToDatabase();
  if (!db || !isDbConnected() || !secureUrl) return refs;

  const [projects, achievements, services, team, testimonials, settings] = await Promise.all([
    Project.find({
      $or: [
        { coverImage: secureUrl },
        { thumbnail: secureUrl },
        { logo: secureUrl },
        { gallery: secureUrl },
        { screenshots: secureUrl },
        { architectureDiagram: secureUrl },
        { ogImage: secureUrl },
      ],
    })
      .select("title")
      .lean(),
    Achievement.find({
      $or: [
        { certificateImage: secureUrl },
        { certificates: secureUrl },
        { eventPhotos: secureUrl },
      ],
    })
      .select("title")
      .lean(),
    Service.find({ bannerImage: secureUrl }).select("title").lean(),
    TeamMember.find({ avatar: secureUrl }).select("name").lean(),
    Testimonial.find({ $or: [{ avatar: secureUrl }, { organizationLogo: secureUrl }] })
      .select("clientName")
      .lean(),
    WebsiteSettings.find({
      $or: [{ logo: secureUrl }, { favicon: secureUrl }, { ogImage: secureUrl }],
    })
      .select("brandName")
      .lean(),
  ]);

  projects.forEach((p) => refs.push(`Project: ${p.title}`));
  achievements.forEach((a) => refs.push(`Achievement: ${a.title}`));
  services.forEach((s) => refs.push(`Service: ${s.title}`));
  team.forEach((t) => refs.push(`Team Member: ${t.name}`));
  testimonials.forEach((t) => refs.push(`Testimonial: ${t.clientName}`));
  settings.forEach((s) => refs.push(`Website Settings: ${s.brandName}`));

  return refs;
}
