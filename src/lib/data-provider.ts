import { connectToDatabase, isDbConnected } from "./mongodb";
import { Project, IProject } from "../models/Project";
import { Achievement, IAchievement } from "../models/Achievement";
import { Service, IService } from "../models/Service";
import { Package, IPackage } from "../models/Package";
import { Enquiry, IEnquiry } from "../models/Enquiry";
import { Testimonial, ITestimonial } from "../models/Testimonial";
import { TeamMember, ITeamMember } from "../models/TeamMember";
import { WebsiteSettings, IWebsiteSettings } from "../models/WebsiteSettings";
import {
  INITIAL_PROJECTS,
  INITIAL_ACHIEVEMENTS,
  INITIAL_SERVICES,
  INITIAL_PACKAGES,
  INITIAL_TESTIMONIALS,
  INITIAL_TEAM_MEMBERS,
  INITIAL_SETTINGS,
} from "./seed-data";

// In-memory fallback stores
let memoryEnquiries: any[] = [];
let memorySettings = { ...INITIAL_SETTINGS };
let memoryProjects = [...INITIAL_PROJECTS];
let memoryAchievements = [...INITIAL_ACHIEVEMENTS];
let memoryServices = [...INITIAL_SERVICES];
let memoryPackages = [...INITIAL_PACKAGES];
let memoryTestimonials = [...INITIAL_TESTIMONIALS];
let memoryTeam = [...INITIAL_TEAM_MEMBERS];

export async function getPublicProjects(): Promise<any[]> {
  try {
    const db = await connectToDatabase();
    if (db && isDbConnected()) {
      const projects = await Project.find({ visibility: "public" }).sort({ order: 1, createdAt: -1 }).lean();
      if (projects && projects.length > 0) return JSON.parse(JSON.stringify(projects));
    }
  } catch (err) {
    console.warn("MongoDB read failed, using fallback:", err);
  }
  return memoryProjects;
}

export async function getProjectBySlug(slug: string): Promise<any | null> {
  try {
    const db = await connectToDatabase();
    if (db && isDbConnected()) {
      const project = await Project.findOne({ slug }).lean();
      if (project) return JSON.parse(JSON.stringify(project));
    }
  } catch (err) {
    console.warn("MongoDB read failed, using fallback:", err);
  }
  return memoryProjects.find((p) => p.slug === slug) || null;
}

export async function getPublicAchievements(): Promise<any[]> {
  try {
    const db = await connectToDatabase();
    if (db && isDbConnected()) {
      const items = await Achievement.find({ isPublished: true }).sort({ order: 1, year: -1 }).lean();
      if (items && items.length > 0) return JSON.parse(JSON.stringify(items));
    }
  } catch (err) {
    console.warn("MongoDB read failed, using fallback:", err);
  }
  return memoryAchievements;
}

export async function getAchievementBySlug(slug: string): Promise<any | null> {
  try {
    const db = await connectToDatabase();
    if (db && isDbConnected()) {
      const item = await Achievement.findOne({ slug }).lean();
      if (item) return JSON.parse(JSON.stringify(item));
    }
  } catch (err) {
    console.warn("MongoDB read failed, using fallback:", err);
  }
  return memoryAchievements.find((a) => a.slug === slug) || null;
}

export async function getPublicServices(): Promise<any[]> {
  try {
    const db = await connectToDatabase();
    if (db && isDbConnected()) {
      const items = await Service.find({ isPublished: true }).sort({ order: 1 }).lean();
      if (items && items.length > 0) return JSON.parse(JSON.stringify(items));
    }
  } catch (err) {
    console.warn("MongoDB read failed, using fallback:", err);
  }
  return memoryServices;
}

export async function getServiceBySlug(slug: string): Promise<any | null> {
  try {
    const db = await connectToDatabase();
    if (db && isDbConnected()) {
      const item = await Service.findOne({ slug }).lean();
      if (item) return JSON.parse(JSON.stringify(item));
    }
  } catch (err) {
    console.warn("MongoDB read failed, using fallback:", err);
  }
  return memoryServices.find((s) => s.slug === slug) || null;
}

export async function getPublicPackages(): Promise<any[]> {
  try {
    const db = await connectToDatabase();
    if (db && isDbConnected()) {
      const items = await Package.find({ isVisible: true }).sort({ order: 1, price: 1 }).lean();
      if (items && items.length > 0) return JSON.parse(JSON.stringify(items));
    }
  } catch (err) {
    console.warn("MongoDB read failed, using fallback:", err);
  }
  return memoryPackages;
}

export async function getWebsiteSettings(): Promise<any> {
  try {
    const db = await connectToDatabase();
    if (db && isDbConnected()) {
      const item = await WebsiteSettings.findOne().lean();
      if (item) return JSON.parse(JSON.stringify(item));
    }
  } catch (err) {
    console.warn("MongoDB read failed, using fallback:", err);
  }
  return memorySettings;
}

export async function getPublicTestimonials(): Promise<any[]> {
  try {
    const db = await connectToDatabase();
    if (db && isDbConnected()) {
      const items = await Testimonial.find({ isApproved: true }).sort({ order: 1 }).lean();
      if (items && items.length > 0) return JSON.parse(JSON.stringify(items));
    }
  } catch (err) {
    console.warn("MongoDB read failed, using fallback:", err);
  }
  return memoryTestimonials;
}

export async function getPublicTeamMembers(): Promise<any[]> {
  try {
    const db = await connectToDatabase();
    if (db && isDbConnected()) {
      const items = await TeamMember.find({ isVisible: true }).sort({ order: 1 }).lean();
      if (items && items.length > 0) return JSON.parse(JSON.stringify(items));
    }
  } catch (err) {
    console.warn("MongoDB read failed, using fallback:", err);
  }
  return memoryTeam;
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
    const db = await connectToDatabase();
    if (db && isDbConnected()) {
      const items = await Enquiry.find().sort({ createdAt: -1 }).lean();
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
