import mongoose, { Schema, Document, Model } from "mongoose";

export interface IWebsiteSettings extends Document {
  brandName: string;
  tagline: string;
  heroHeadline: string;
  heroSubhead: string;
  logo: string;
  email: string;
  phone: string;
  whatsappNumber: string;
  instagramUrl: string;
  linkedinUrl: string;
  githubUrl: string;
  address?: string;
  stats: {
    hackathonsWon: string;
    projectsDelivered: string;
    liveProducts: string;
    clientsServed: string;
    technologiesCount: string;
  };
  metaTitle: string;
  metaDescription: string;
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
    logo: { type: String, default: "/images/ct-logo.svg" },
    email: { type: String, default: "contact@creativetanks.com" },
    phone: { type: String, default: "+91 98765 43210" },
    whatsappNumber: { type: String, default: "919876543210" },
    instagramUrl: { type: String, default: "https://instagram.com/creativetanks" },
    linkedinUrl: { type: String, default: "https://linkedin.com/company/creativetanks" },
    githubUrl: { type: String, default: "https://github.com/creativetanks" },
    address: { type: String, default: "Innovation Hub, Tech City, India" },
    stats: {
      hackathonsWon: { type: String, default: "4+" },
      projectsDelivered: { type: String, default: "25+" },
      liveProducts: { type: String, default: "8+" },
      clientsServed: { type: String, default: "15+" },
      technologiesCount: { type: String, default: "20+" },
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
  },
  { timestamps: true }
);

export const WebsiteSettings: Model<IWebsiteSettings> =
  mongoose.models.WebsiteSettings ||
  mongoose.model<IWebsiteSettings>("WebsiteSettings", WebsiteSettingsSchema);
