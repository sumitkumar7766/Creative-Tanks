import mongoose, { Schema, Document, Model } from "mongoose";

export interface IWebsiteSettings extends Document {
  brandName: string;
  tagline: string;
  heroHeadline: string;
  heroSubhead: string;
  heroPrimaryCtaLabel: string;
  heroPrimaryCtaHref: string;
  heroSecondaryCtaLabel: string;
  heroSecondaryCtaHref: string;
  logo: string;
  favicon: string;
  siteUrl: string;
  email: string;
  phone: string;
  whatsappNumber: string;
  whatsappDefaultTemplate: string;
  instagramUrl: string;
  linkedinUrl: string;
  githubUrl: string;
  address?: string;
  branding: {
    primaryColor: string;
    accentColor: string;
    darkModeDefault: boolean;
  };
  stats: {
    hackathonsWon: string;
    projectsDelivered: string;
    liveProducts: string;
    clientsServed: string;
    technologiesCount: string;
    verifiedByAdmin: boolean;
  };
  metaTitle: string;
  metaDescription: string;
  metaKeywords: string[];
  ogImage: string;
  emailConfig: {
    smtpHost: string;
    smtpPort: number;
    smtpUser: string;
    fromEmail: string;
    notificationEmail: string;
  };
  maintenanceMode: {
    enabled: boolean;
    title: string;
    message: string;
  };
  aboutContent: {
    intro: string;
    mission: string;
    vision: string;
    journey: string;
    culture: string;
  };
  finalCta: {
    title: string;
    subtitle: string;
    primaryLabel: string;
    primaryHref: string;
  };
  footer: {
    tagline: string;
    copyrightText: string;
  };
  contentBlocks: {
    key: string;
    title: string;
    body: string;
    status: "draft" | "published";
    updatedAt: Date;
    version: number;
  }[];
  createdAt: Date;
  updatedAt: Date;
}

const WebsiteSettingsSchema = new Schema<IWebsiteSettings>(
  {
    brandName: { type: String, default: "CREATIVE TANKS" },
    tagline: { type: String, default: "We Build. We Innovate. We Deliver." },
    heroHeadline: {
      type: String,
      default: "We Don't Just Build Projects. We Build What Comes Next.",
    },
    heroSubhead: {
      type: String,
      default:
        "From hackathon-winning innovations to real-world digital products, Creative Tanks transforms ambitious ideas into powerful technology.",
    },
    heroPrimaryCtaLabel: { type: String, default: "Explore Our Work" },
    heroPrimaryCtaHref: { type: String, default: "/projects" },
    heroSecondaryCtaLabel: { type: String, default: "Build Your Project" },
    heroSecondaryCtaHref: { type: String, default: "/build-your-project" },
    logo: { type: String, default: "/images/logo.png" },
    favicon: { type: String, default: "/favicon.ico" },
    siteUrl: { type: String, default: "http://localhost:3000" },
    email: { type: String, default: "creativetanksteam@gmail.com" },
    phone: { type: String, default: "+91 62044 14757" },
    whatsappNumber: { type: String, default: "916204414757" },
    whatsappDefaultTemplate: {
      type: String,
      default: "Hello Creative Tanks team, I would like to enquire about building a digital project!",
    },
    instagramUrl: { type: String, default: "https://instagram.com/creativetanks" },
    linkedinUrl: { type: String, default: "https://linkedin.com/company/creativetanks" },
    githubUrl: { type: String, default: "https://github.com/creativetanks" },
    address: { type: String, default: "Innovation Hub, Tech City, India" },
    branding: {
      primaryColor: { type: String, default: "#FF6B2C" },
      accentColor: { type: String, default: "#FF9B45" },
      darkModeDefault: { type: Boolean, default: true },
    },
    stats: {
      hackathonsWon: { type: String, default: "4+" },
      projectsDelivered: { type: String, default: "25+" },
      liveProducts: { type: String, default: "8+" },
      clientsServed: { type: String, default: "15+" },
      technologiesCount: { type: String, default: "20+" },
      verifiedByAdmin: { type: Boolean, default: true },
    },
    metaTitle: {
      type: String,
      default: "Creative Tanks | Award-Winning Digital Agency & Innovation Team",
    },
    metaDescription: {
      type: String,
      default:
        "Premium digital solutions, hackathon-winning software architecture, custom web applications, AI/ML, SaaS and high-performance websites starting from ₹1,399.",
    },
    metaKeywords: [{ type: String }],
    ogImage: { type: String, default: "/images/ui-reference.jpg" },
    emailConfig: {
      smtpHost: { type: String, default: "smtp.gmail.com" },
      smtpPort: { type: Number, default: 587 },
      smtpUser: { type: String, default: "creativetanksteam@gmail.com" },
      fromEmail: { type: String, default: "Creative Tanks <creativetanksteam@gmail.com>" },
      notificationEmail: { type: String, default: "creativetanksteam@gmail.com" },
    },
    maintenanceMode: {
      enabled: { type: Boolean, default: false },
      title: { type: String, default: "We're Upgrading Our Systems" },
      message: {
        type: String,
        default: "Creative Tanks is deploying platform enhancements. We will be back online shortly.",
      },
    },
    aboutContent: {
      intro: {
        type: String,
        default:
          "Creative Tanks is a technology-driven innovation and software development collective born out of national hackathon victories.",
      },
      mission: {
        type: String,
        default:
          "To empower visionary startups, entrepreneurs, and institutions with mission-critical software solutions that deliver measurable commercial impact.",
      },
      vision: {
        type: String,
        default:
          "To become the premier benchmark for high-speed, high-fidelity software engineering where bold ideas become production-ready systems.",
      },
      journey: {
        type: String,
        default:
          "Started as a competitive engineering squad winning national hackathons, evolving into a full-stack digital innovation agency.",
      },
      culture: {
        type: String,
        default: "Zero bloat architecture, production-first rigor, cinematic design, and transparent delivery.",
      },
    },
    finalCta: {
      title: { type: String, default: "Your Next Big Idea Starts Here." },
      subtitle: {
        type: String,
        default:
          "Whether you need a high-converting website, an AI agent system, or custom software architecture, Creative Tanks is ready to deliver.",
      },
      primaryLabel: { type: String, default: "Let's Discuss Your Project" },
      primaryHref: { type: String, default: "/build-your-project" },
    },
    footer: {
      tagline: {
        type: String,
        default:
          "Turning bold ideas into powerful digital experiences through world-class engineering, hackathon-winning innovation, and 3D web craft.",
      },
      copyrightText: { type: String, default: "© 2026 Creative Tanks. All rights reserved." },
    },
    contentBlocks: [
      {
        key: { type: String },
        title: { type: String },
        body: { type: String },
        status: { type: String, enum: ["draft", "published"], default: "published" },
        updatedAt: { type: Date, default: Date.now },
        version: { type: Number, default: 1 },
      },
    ],
  },
  { timestamps: true }
);

export const WebsiteSettings: Model<IWebsiteSettings> =
  mongoose.models.WebsiteSettings ||
  mongoose.model<IWebsiteSettings>("WebsiteSettings", WebsiteSettingsSchema);
