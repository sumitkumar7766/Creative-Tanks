import { connectToDatabase, isDbConnected } from "./mongodb";
import { AdminUser } from "../models/AdminUser";
import { Role } from "../models/Role";
import { Project } from "../models/Project";
import { Achievement } from "../models/Achievement";
import { Service } from "../models/Service";
import { Package } from "../models/Package";
import { ComparisonFeature } from "../models/ComparisonFeature";
import { PricingRule } from "../models/PricingRule";
import { Client } from "../models/Client";
import { Testimonial } from "../models/Testimonial";
import { TeamMember } from "../models/TeamMember";
import { MediaAsset } from "../models/MediaAsset";
import { WebsiteSettings } from "../models/WebsiteSettings";
import { Notification } from "../models/Notification";
import { hashPassword } from "./auth";
import {
  INITIAL_SETTINGS,
  INITIAL_PROJECTS,
  INITIAL_ACHIEVEMENTS,
  INITIAL_SERVICES,
  INITIAL_PACKAGES,
  INITIAL_TESTIMONIALS,
  INITIAL_TEAM_MEMBERS,
  INITIAL_PRICING_RULES,
  INITIAL_COMPARISON_FEATURES,
  INITIAL_ROLES,
  INITIAL_CLIENTS,
  INITIAL_MEDIA_ASSETS,
} from "./seed-data";

let bootstrapPromise: Promise<void> | null = null;

/**
 * Ensures initial data is populated once when the database is completely empty.
 * Never overwrites existing admin edits or deletions.
 */
export async function ensureDatabaseBootstrapped(): Promise<void> {
  if (bootstrapPromise) return bootstrapPromise;

  bootstrapPromise = (async () => {
    try {
      const db = await connectToDatabase();
      if (!db || !isDbConnected()) return;

      const [adminCount, settingsCount] = await Promise.all([
        AdminUser.countDocuments(),
        WebsiteSettings.countDocuments(),
      ]);

      if (adminCount === 0 && settingsCount === 0) {
        await runDatabaseSeed(false);
      } else if (adminCount === 0) {
        // Ensure super admin exists even if settings already exist
        const adminEmail = (process.env.ADMIN_DEFAULT_EMAIL || "admin@creativetanks.com").toLowerCase();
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
    } catch (err) {
      console.warn("Bootstrap check notice:", err);
      bootstrapPromise = null;
    }
  })();

  return bootstrapPromise;
}

export async function runDatabaseSeed(forceReset: boolean = false) {
  const db = await connectToDatabase();
  if (!db || !isDbConnected()) {
    return {
      success: true,
      mode: "fallback",
      message: "Database not connected; memory store active.",
    };
  }

  try {
    if (forceReset) {
      await Promise.all([
        Project.deleteMany({}),
        Achievement.deleteMany({}),
        Service.deleteMany({}),
        Package.deleteMany({}),
        ComparisonFeature.deleteMany({}),
        PricingRule.deleteMany({}),
        Client.deleteMany({}),
        Testimonial.deleteMany({}),
        TeamMember.deleteMany({}),
        MediaAsset.deleteMany({}),
        WebsiteSettings.deleteMany({}),
        Role.deleteMany({}),
      ]);
    }

    // 1. Roles
    for (const r of INITIAL_ROLES) {
      await Role.findOneAndUpdate({ slug: r.slug }, r, { upsert: true, new: true });
    }

    // 2. Super Admin User
    const adminEmail = (process.env.ADMIN_DEFAULT_EMAIL || "admin@creativetanks.com").toLowerCase();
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

    // 3. Settings
    const existingSettings = await WebsiteSettings.findOne();
    if (!existingSettings) {
      await WebsiteSettings.create(INITIAL_SETTINGS);
    }

    // 4. Projects
    for (const proj of INITIAL_PROJECTS) {
      await Project.findOneAndUpdate(
        { slug: proj.slug },
        {
          ...proj,
          publishStatus: "published",
          showOnHomepage: true,
          projectType:
            proj.category === "product"
              ? "own_product"
              : proj.category === "innovation"
              ? "innovation"
              : "client_project",
        },
        { upsert: true, new: true }
      );
    }

    // 5. Achievements
    for (const ach of INITIAL_ACHIEVEMENTS) {
      await Achievement.findOneAndUpdate(
        { slug: ach.slug },
        { ...ach, status: "published", certificates: [ach.certificateImage] },
        { upsert: true, new: true }
      );
    }

    // 6. Services
    for (const srv of INITIAL_SERVICES) {
      await Service.findOneAndUpdate({ slug: srv.slug }, srv, { upsert: true, new: true });
    }

    // 7. Packages
    for (const pkg of INITIAL_PACKAGES) {
      const pkgType =
        pkg.slug.includes("portfolio")
          ? "starter"
          : pkg.slug.includes("business")
          ? "professional"
          : pkg.slug.includes("web-app")
          ? "business"
          : "enterprise";
      await Package.findOneAndUpdate(
        { slug: pkg.slug },
        { ...pkg, packageType: pkgType, isActive: true },
        { upsert: true, new: true }
      );
    }

    // 8. Comparison Features
    const compCount = await ComparisonFeature.countDocuments();
    if (compCount === 0) {
      await ComparisonFeature.insertMany(INITIAL_COMPARISON_FEATURES);
    }

    // 9. Pricing Rules
    for (const rule of INITIAL_PRICING_RULES) {
      await PricingRule.findOneAndUpdate({ featureKey: rule.featureKey }, rule, {
        upsert: true,
        new: true,
      });
    }

    // 10. Clients
    const clientCount = await Client.countDocuments();
    if (clientCount === 0) {
      await Client.insertMany(INITIAL_CLIENTS);
    }

    // 11. Testimonials
    const testCount = await Testimonial.countDocuments();
    if (testCount === 0) {
      await Testimonial.insertMany(
        INITIAL_TESTIMONIALS.map((t) => ({ ...t, status: "approved", isPublished: true }))
      );
    }

    // 12. Team Members
    for (const member of INITIAL_TEAM_MEMBERS) {
      await TeamMember.findOneAndUpdate({ name: member.name }, member, {
        upsert: true,
        new: true,
      });
    }

    // 13. Media Assets
    for (const media of INITIAL_MEDIA_ASSETS) {
      await MediaAsset.findOneAndUpdate({ publicId: media.publicId }, media, {
        upsert: true,
        new: true,
      });
    }

    // 14. Welcome Notification
    const notifCount = await Notification.countDocuments();
    if (notifCount === 0) {
      await Notification.create({
        type: "system",
        title: "Admin Control Center Ready",
        message: "Creative Tanks database has been initialized with live portfolio, pricing, and CMS records.",
        link: "/admin/dashboard",
        isRead: false,
      });
    }

    return { success: true, message: "Database successfully seeded!" };
  } catch (error: any) {
    console.error("❌ Error running database seed:", error);
    return { success: false, error: error.message };
  }
}
