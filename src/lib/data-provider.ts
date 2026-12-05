import { unstable_cache } from "next/cache";
import { connectToDatabase, isDbConnected } from "./mongodb";
import { ensureDatabaseBootstrapped } from "./db-seed";
import { Project } from "../models/Project";
import { Achievement } from "../models/Achievement";
import { Service } from "../models/Service";
import { Package } from "../models/Package";
import { ComparisonFeature } from "../models/ComparisonFeature";
import { Enquiry } from "../models/Enquiry";
import { Testimonial } from "../models/Testimonial";
import { TeamMember } from "../models/TeamMember";
import { sanitizeTeamMemberForPublic } from "./team-profile";
import { WebsiteSettings } from "../models/WebsiteSettings";
import { PricingRule } from "../models/PricingRule";
import {
  INITIAL_PROJECTS,
  INITIAL_ACHIEVEMENTS,
  INITIAL_SERVICES,
  INITIAL_PACKAGES,
  INITIAL_TESTIMONIALS,
  INITIAL_TEAM_MEMBERS,
  INITIAL_SETTINGS,
  INITIAL_COMPARISON_FEATURES,
  INITIAL_PRICING_RULES,
} from "./seed-data";

const memoryEnquiries: any[] = [];

const _getPublicProjectsCached = unstable_cache(
  async (): Promise<any[]> => {
    await ensureDatabaseBootstrapped();
    const db = await connectToDatabase();
    if (!db || !isDbConnected()) throw new Error("DB not connected");
    const projects = await Project.find({
      visibility: { $in: ["public", "partial"] },
      publishStatus: "published",
    })
      .sort({ order: 1, createdAt: -1 })
      .lean();
    return JSON.parse(JSON.stringify(projects));
  },
  ["public-projects"],
  { revalidate: 30, tags: ["public-data"] }
);

export async function getPublicProjects(): Promise<any[]> {
  try {
    return await _getPublicProjectsCached();
  } catch (err) {
    console.warn("MongoDB read failed (getPublicProjects):", err);
    return [];
  }
}

export async function getProjectBySlug(slug: string): Promise<any | null> {
  try {
    await ensureDatabaseBootstrapped();
    const db = await connectToDatabase();
    if (db && isDbConnected()) {
      const project = await Project.findOne({
        slug,
        visibility: { $in: ["public", "partial"] },
      }).lean();
      return project ? JSON.parse(JSON.stringify(project)) : null;
    }
  } catch (err) {
    console.warn("MongoDB read failed:", err);
  }
  return null;
}

const _getPublicAchievementsCached = unstable_cache(
  async (): Promise<any[]> => {
    await ensureDatabaseBootstrapped();
    const db = await connectToDatabase();
    if (!db || !isDbConnected()) throw new Error("DB not connected");
    const items = await Achievement.find({ isPublished: true, status: { $ne: "archived" } })
      .sort({ order: 1, year: -1 })
      .lean();
    return JSON.parse(JSON.stringify(items));
  },
  ["public-achievements"],
  { revalidate: 60, tags: ["public-data"] }
);

export async function getPublicAchievements(): Promise<any[]> {
  try {
    return await _getPublicAchievementsCached();
  } catch (err) {
    console.warn("MongoDB read failed (getPublicAchievements):", err);
    return [];
  }
}

export async function getAchievementBySlug(slug: string): Promise<any | null> {
  try {
    await ensureDatabaseBootstrapped();
    const db = await connectToDatabase();
    if (db && isDbConnected()) {
      const item = await Achievement.findOne({ slug, isPublished: true }).lean();
      return item ? JSON.parse(JSON.stringify(item)) : null;
    }
  } catch (err) {
    console.warn("MongoDB read failed:", err);
  }
  return null;
}

export const getPublicServices = unstable_cache(
  async (): Promise<any[]> => {
    try {
      await ensureDatabaseBootstrapped();
      const db = await connectToDatabase();
      if (db && isDbConnected()) {
        const items = await Service.find({ isPublished: true }).sort({ order: 1 }).lean();
        return JSON.parse(JSON.stringify(items));
      }
    } catch (err) {
      console.warn("MongoDB read failed:", err);
    }
    return [];
  },
  ["public-services"],
  { revalidate: 60, tags: ["public-data"] }
);

export async function getServiceBySlug(slug: string): Promise<any | null> {
  try {
    await ensureDatabaseBootstrapped();
    const db = await connectToDatabase();
    if (db && isDbConnected()) {
      const item = await Service.findOne({ slug, isPublished: true }).lean();
      return item ? JSON.parse(JSON.stringify(item)) : null;
    }
  } catch (err) {
    console.warn("MongoDB read failed:", err);
  }
  return null;
}

export const getPublicPackages = unstable_cache(
  async (): Promise<any[]> => {
    try {
      await ensureDatabaseBootstrapped();
      const db = await connectToDatabase();
      if (db && isDbConnected()) {
        const items = await Package.find({ isVisible: true, isActive: true })
          .sort({ order: 1, price: 1 })
          .lean();
        return JSON.parse(JSON.stringify(items));
      }
    } catch (err) {
      console.warn("MongoDB read failed:", err);
    }
    return [];
  },
  ["public-packages"],
  { revalidate: 60, tags: ["public-data"] }
);

export const getPublicComparisonFeatures = unstable_cache(
  async (): Promise<any[]> => {
    try {
      await ensureDatabaseBootstrapped();
      const db = await connectToDatabase();
      if (db && isDbConnected()) {
        const items = await ComparisonFeature.find({ isVisible: true }).sort({ order: 1 }).lean();
        return JSON.parse(JSON.stringify(items));
      }
    } catch (err) {
      console.warn("MongoDB read failed:", err);
    }
    return [];
  },
  ["public-comparison-features"],
  { revalidate: 60, tags: ["public-data"] }
);

export const getActivePricingRules = unstable_cache(
  async (): Promise<any[]> => {
    try {
      await ensureDatabaseBootstrapped();
      const db = await connectToDatabase();
      if (db && isDbConnected()) {
        const items = await PricingRule.find({ isActive: true }).sort({ ruleType: 1, name: 1 }).lean();
        return JSON.parse(JSON.stringify(items));
      }
    } catch (err) {
      console.warn("MongoDB read failed:", err);
    }
    return [];
  },
  ["public-pricing-rules"],
  { revalidate: 60, tags: ["public-data"] }
);

const _getWebsiteSettingsCached = unstable_cache(
  async (): Promise<any> => {
    await ensureDatabaseBootstrapped();
    const db = await connectToDatabase();
    if (!db || !isDbConnected()) throw new Error("DB not connected");
    const item = await WebsiteSettings.findOne().lean();
    if (item) return JSON.parse(JSON.stringify(item));
    return INITIAL_SETTINGS;
  },
  ["website-settings"],
  { revalidate: 30, tags: ["public-data"] }
);

export async function getWebsiteSettings(): Promise<any> {
  try {
    return await _getWebsiteSettingsCached();
  } catch (err) {
    console.warn("MongoDB read failed (getWebsiteSettings):", err);
    return INITIAL_SETTINGS;
  }
}

export const getPublicTestimonials = unstable_cache(
  async (): Promise<any[]> => {
    try {
      await ensureDatabaseBootstrapped();
      const db = await connectToDatabase();
      if (db && isDbConnected()) {
        const items = await Testimonial.find({
          isApproved: true,
          isPublished: true,
          status: "approved",
        })
          .sort({ order: 1, createdAt: -1 })
          .lean();
        return JSON.parse(JSON.stringify(items));
      }
    } catch (err) {
      console.warn("MongoDB read failed:", err);
    }
    return [];
  },
  ["public-testimonials"],
  { revalidate: 60, tags: ["public-data"] }
);

const _getPublicTeamMembersCached = unstable_cache(
  async (): Promise<any[]> => {
    await ensureDatabaseBootstrapped();
    const db = await connectToDatabase();
    if (!db || !isDbConnected()) throw new Error("DB not connected");
    const items = await TeamMember.find({ isVisible: true, profileApproved: { $ne: false } })
      .select("-passwordHash -email -phone")
      .sort({ order: 1 })
      .lean();
    return JSON.parse(
      JSON.stringify(items.map((m) => sanitizeTeamMemberForPublic(m)).filter(Boolean))
    );
  },
  ["public-team-members"],
  { revalidate: 60, tags: ["public-data"] }
);

export async function getPublicTeamMembers(): Promise<any[]> {
  try {
    return await _getPublicTeamMembersCached();
  } catch (err) {
    console.warn("MongoDB read failed (getPublicTeamMembers):", err);
    return [];
  }
}

export async function saveEnquiryRecord(data: any): Promise<any> {
  try {
    const db = await connectToDatabase();
    if (db && isDbConnected()) {
      const created = await Enquiry.create(data);
      return JSON.parse(JSON.stringify(created));
    }
  } catch (err) {
    console.warn("MongoDB save failed, using memory store:", err);
  }
  const record = { ...data, _id: "mem_" + Date.now(), createdAt: new Date() };
  memoryEnquiries.unshift(record);
  return record;
}

export async function getAllEnquiries(): Promise<any[]> {
  try {
    await ensureDatabaseBootstrapped();
    const db = await connectToDatabase();
    if (db && isDbConnected()) {
      const items = await Enquiry.find({ archived: { $ne: true } })
        .sort({ createdAt: -1 })
        .lean();
      return JSON.parse(JSON.stringify(items));
    }
  } catch (err) {
    console.warn("MongoDB read failed, using fallback:", err);
  }
  return memoryEnquiries;
}

export async function updateEnquiryStatus(id: string, status: string, note?: string): Promise<any> {
  try {
    const db = await connectToDatabase();
    if (db && isDbConnected()) {
      const updateData: any = { status };
      if (note) {
        updateData.$push = { internalNotes: { note, author: "Admin", createdAt: new Date() } };
      }
      const updated = await Enquiry.findByIdAndUpdate(id, updateData, { new: true });
      return JSON.parse(JSON.stringify(updated));
    }
  } catch (err) {
    console.warn("MongoDB update failed:", err);
  }
  const target = memoryEnquiries.find((e) => e._id === id || e.enquiryId === id);
  if (target) {
    target.status = status;
    if (note) {
      target.internalNotes = target.internalNotes || [];
      target.internalNotes.push({ note, author: "Admin", createdAt: new Date() });
    }
  }
  return target;
}
