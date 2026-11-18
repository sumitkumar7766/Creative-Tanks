import mongoose, { Schema, Document, Model } from "mongoose";

export interface IProject extends Document {
  title: string;
  slug: string;
  tagline: string;
  category: "client" | "product" | "real_world" | "innovation" | "hackathon";
  industry: string;
  technologies: string[];
  status: "live" | "delivered" | "in_development" | "prototype" | "maintenance" | "archived";
  coverImage: string;
  gallery: string[];
  demoVideo?: string;
  shortOverview: string;
  detailedOverview: string;
  clientInfo?: string;
  problemStatement?: string;
  challenges?: string;
  solution?: string;
  features: string[];
  architectureDiagram?: string;
  liveUrl?: string;
  githubUrl?: string;
  demoUrl?: string;
  metrics: { label: string; value: string }[];
  featured: boolean;
  visibility: "public" | "partial" | "private";
  order: number;
  createdAt: Date;
  updatedAt: Date;
}

const ProjectSchema = new Schema<IProject>(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    tagline: { type: String, required: true },
    category: {
      type: String,
      enum: ["client", "product", "real_world", "innovation", "hackathon"],
      default: "client",
      index: true,
    },
    industry: { type: String, required: true },
    technologies: [{ type: String, trim: true }],
    status: {
      type: String,
      enum: ["live", "delivered", "in_development", "prototype", "maintenance", "archived"],
      default: "delivered",
      index: true,
    },
    coverImage: { type: String, required: true },
    gallery: [{ type: String }],
    demoVideo: { type: String },
    shortOverview: { type: String, required: true },
    detailedOverview: { type: String, required: true },
    clientInfo: { type: String },
    problemStatement: { type: String },
    challenges: { type: String },
    solution: { type: String },
    features: [{ type: String }],
    architectureDiagram: { type: String },
    liveUrl: { type: String },
    githubUrl: { type: String },
    demoUrl: { type: String },
    metrics: [
      {
        label: { type: String },
        value: { type: String },
      },
    ],
    featured: { type: Boolean, default: false, index: true },
    visibility: {
      type: String,
      enum: ["public", "partial", "private"],
      default: "public",
      index: true,
    },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export const Project: Model<IProject> =
  mongoose.models.Project || mongoose.model<IProject>("Project", ProjectSchema);
