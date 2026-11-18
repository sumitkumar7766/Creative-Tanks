import { connectToDatabase, isDbConnected } from "./mongodb";
import { AdminUser } from "../models/AdminUser";
import { Project } from "../models/Project";
import { Achievement } from "../models/Achievement";
import { Service } from "../models/Service";
import { Package } from "../models/Package";
import { Testimonial } from "../models/Testimonial";
import { TeamMember } from "../models/TeamMember";
import { WebsiteSettings } from "../models/WebsiteSettings";
import { hashPassword } from "./auth";
import {
  INITIAL_SETTINGS,
  INITIAL_PROJECTS,
  INITIAL_ACHIEVEMENTS,
  INITIAL_SERVICES,
  INITIAL_PACKAGES,
  INITIAL_TESTIMONIALS,
  INITIAL_TEAM_MEMBERS,
} from "./seed-data";

export async function runDatabaseSeed(forceReset: boolean = false) {
  const db = await connectToDatabase();
  if (!db || !isDbConnected()) {
    console.log("ℹ️ MongoDB not connected. Operating in high-speed in-memory fallback mode.");
    return { success: true, mode: "fallback", message: "Database not connected; memory store active." };
  }

  try {
    if (forceReset) {
      await Promise.all([
        Project.deleteMany({}),
        Achievement.deleteMany({}),
        Service.deleteMany({}),
        Package.deleteMany({}),
        Testimonial.deleteMany({}),
        TeamMember.deleteMany({}),
        WebsiteSettings.deleteMany({}),
      ]);
    }

    // 1. Settings
    const existingSettings = await WebsiteSettings.findOne();
    if (!existingSettings) {
      await WebsiteSettings.create(INITIAL_SETTINGS);
    }

    // 2. Super Admin User
    const adminEmail = process.env.ADMIN_DEFAULT_EMAIL || "admin@creativetanks.com";
    const existingAdmin = await AdminUser.findOne({ email: adminEmail });
    if (!existingAdmin) {
      const password = process.env.ADMIN_DEFAULT_PASSWORD || "CreativeAdmin2026!";
      const passwordHash = await hashPassword(password);
      await AdminUser.create({
        name: "Sumit Kumar (Super Admin)",
        email: adminEmail,
        passwordHash,
        role: "super_admin",
        permissions: ["all"],
        isActive: true,
      });
    }

    // 3. Projects
    for (const proj of INITIAL_PROJECTS) {
      await Project.findOneAndUpdate({ slug: proj.slug }, proj, { upsert: true, new: true });
    }

    // 4. Achievements
    for (const ach of INITIAL_ACHIEVEMENTS) {
      await Achievement.findOneAndUpdate({ slug: ach.slug }, ach, { upsert: true, new: true });
    }

    // 5. Services
    for (const srv of INITIAL_SERVICES) {
      await Service.findOneAndUpdate({ slug: srv.slug }, srv, { upsert: true, new: true });
    }

    // 6. Packages
    for (const pkg of INITIAL_PACKAGES) {
      await Package.findOneAndUpdate({ slug: pkg.slug }, pkg, { upsert: true, new: true });
    }

    // 7. Testimonials
    const testCount = await Testimonial.countDocuments();
    if (testCount === 0) {
      await Testimonial.insertMany(INITIAL_TESTIMONIALS);
    }

    // 8. Team Members
    for (const member of INITIAL_TEAM_MEMBERS) {
      await TeamMember.findOneAndUpdate({ name: member.name }, member, { upsert: true, new: true });
    }

    return { success: true, message: "Database successfully seeded!" };
  } catch (error: any) {
    console.error("❌ Error running database seed:", error);
    return { success: false, error: error.message };
  }
}
