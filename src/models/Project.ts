import mongoose, { Schema, Document, Model } from "mongoose";

export const AGENCY_PROJECT_STATUSES = [
  "Project Initiated",
  "Requirements Gathering",
  "Planning",
  "UI/UX Design",
  "Design Review",
  "Development",
  "Frontend Development",
  "Backend Development",
  "Integration",
  "Testing",
  "Quality Assurance",
  "Client Review",
  "Revision",
  "Deployment",
  "Final Delivery",
  "Delivered — Awaiting Client Review",
  "Completed",
  "On Hold",
  "Cancelled",
] as const;

export type AgencyProjectStatus = (typeof AGENCY_PROJECT_STATUSES)[number];

export interface IProjectTeamAssignment {
  memberId: string;
  memberName: string;
  avatar?: string;
  role: string;
  responsibility: string;
  clientVisible: boolean;
  assignedAt: Date;
}

export interface IProject extends Document {
  title: string;
  slug: string;
  tagline: string;
  category: "client" | "product" | "real_world" | "innovation" | "hackathon";
  projectType: "client_project" | "own_product" | "real_world" | "innovation" | "hackathon";
  industry: string;
  technologies: string[];
  frontendTech: string[];
  backendTech: string[];
  databaseTech: string[];
  cloudHosting: string[];
  apis: string[];
  tools: string[];
  status: "live" | "delivered" | "in_development" | "prototype" | "maintenance" | "archived";
  agencyStatus: AgencyProjectStatus;
  clientId?: string;
  projectManagerId?: string;
  projectManagerName?: string;
  teamAssignments: IProjectTeamAssignment[];
  progressMode: "milestone_weighted" | "task_weighted" | "manual";
  calculatedProgress: number;
  progressBasis: string;
  manualProgressAdjustment?: number;
  manualProgressReason?: string;
  clientBlockedNotice?: string;
  lastProgressUpdate?: Date;
  estimatedCompletionDate?: Date;
  budgetPrivate?: number;
  deliveryConfirmation?: {
    decision:
      | "Project Delivered Successfully"
      | "Minor Revisions Needed"
      | "Major Issue/Not Yet Complete";
    feedback?: string;
    confirmedBy?: string;
    confirmedAt?: Date;
  };
  reviewEligible: boolean;
  logo?: string;
  thumbnail?: string;
  coverImage: string;
  gallery: string[];
  screenshots: string[];
  demoVideo?: string;
  shortOverview: string;
  detailedOverview: string;
  clientInfo?: string;
  clientName?: string;
  clientIndustry?: string;
  clientLogo?: string;
  clientTestimonial?: string;
  problemStatement?: string;
  challenges?: string;
  solution?: string;
  developmentProcess?: string;
  features: string[];
  results?: string;
  lessonsLearned?: string;
  architectureDiagram?: string;
  liveUrl?: string;
  githubUrl?: string;
  demoUrl?: string;
  proofUrl?: string;
  relatedLinks: { label: string; url: string }[];
  metrics: { label: string; value: string }[];
  startDate?: Date;
  completionDate?: Date;
  deliveryTimeline?: string;
  seoTitle?: string;
  metaDescription?: string;
  ogImage?: string;
  canonicalUrl?: string;
  publishStatus: "draft" | "published" | "scheduled";
  scheduledAt?: Date;
  featured: boolean;
  showOnHomepage: boolean;
  visibility: "public" | "partial" | "private";
  viewsCount: number;
  order: number;
  createdAt: Date;
  updatedAt: Date;
}

const ProjectSchema = new Schema<IProject>(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    tagline: { type: String, default: "" },
    category: {
      type: String,
      enum: ["client", "product", "real_world", "innovation", "hackathon"],
      default: "client",
      index: true,
    },
    projectType: {
      type: String,
      enum: ["client_project", "own_product", "real_world", "innovation", "hackathon"],
      default: "client_project",
      index: true,
    },
    industry: { type: String, required: true, default: "Technology", index: true },
    technologies: [{ type: String, trim: true }],
    frontendTech: [{ type: String, trim: true }],
    backendTech: [{ type: String, trim: true }],
    databaseTech: [{ type: String, trim: true }],
    cloudHosting: [{ type: String, trim: true }],
    apis: [{ type: String, trim: true }],
    tools: [{ type: String, trim: true }],
    status: {
      type: String,
      enum: ["live", "delivered", "in_development", "prototype", "maintenance", "archived"],
      default: "delivered",
      index: true,
    },
    agencyStatus: {
      type: String,
      enum: AGENCY_PROJECT_STATUSES,
      default: "Project Initiated",
      index: true,
    },
    clientId: { type: String, index: true },
    projectManagerId: { type: String, index: true },
    projectManagerName: { type: String },
    teamAssignments: [
      {
        memberId: { type: String, required: true },
        memberName: { type: String, required: true },
        avatar: { type: String },
        role: { type: String, default: "Developer" },
        responsibility: { type: String, default: "" },
        clientVisible: { type: Boolean, default: true },
        assignedAt: { type: Date, default: Date.now },
      },
    ],
    progressMode: {
      type: String,
      enum: ["milestone_weighted", "task_weighted", "manual"],
      default: "milestone_weighted",
    },
    calculatedProgress: { type: Number, default: 0, min: 0, max: 100 },
    progressBasis: { type: String, default: "Milestone weighted completion" },
    manualProgressAdjustment: { type: Number, min: 0, max: 100 },
    manualProgressReason: { type: String },
    clientBlockedNotice: { type: String },
    lastProgressUpdate: { type: Date },
    estimatedCompletionDate: { type: Date },
    budgetPrivate: { type: Number },
    deliveryConfirmation: {
      decision: {
        type: String,
        enum: [
          "Project Delivered Successfully",
          "Minor Revisions Needed",
          "Major Issue/Not Yet Complete",
        ],
      },
      feedback: { type: String },
      confirmedBy: { type: String },
      confirmedAt: { type: Date },
    },
    reviewEligible: { type: Boolean, default: false },
    logo: { type: String },
    thumbnail: { type: String },
    coverImage: { type: String, required: true },
    gallery: [{ type: String }],
    screenshots: [{ type: String }],
    demoVideo: { type: String },
    shortOverview: { type: String, required: true },
    detailedOverview: { type: String, required: true },
    clientInfo: { type: String },
    clientName: { type: String },
    clientIndustry: { type: String },
    clientLogo: { type: String },
    clientTestimonial: { type: String },
    problemStatement: { type: String },
    challenges: { type: String },
    solution: { type: String },
    developmentProcess: { type: String },
    features: [{ type: String }],
    results: { type: String },
    lessonsLearned: { type: String },
    architectureDiagram: { type: String },
    liveUrl: { type: String },
    githubUrl: { type: String },
    demoUrl: { type: String },
    proofUrl: { type: String },
    relatedLinks: [{ label: { type: String }, url: { type: String } }],
    metrics: [{ label: { type: String }, value: { type: String } }],
    startDate: { type: Date },
    completionDate: { type: Date },
    deliveryTimeline: { type: String },
    seoTitle: { type: String },
    metaDescription: { type: String },
    ogImage: { type: String },
    canonicalUrl: { type: String },
    publishStatus: {
      type: String,
      enum: ["draft", "published", "scheduled"],
      default: "published",
      index: true,
    },
    scheduledAt: { type: Date },
    featured: { type: Boolean, default: false, index: true },
    showOnHomepage: { type: Boolean, default: true, index: true },
    visibility: {
      type: String,
      enum: ["public", "partial", "private"],
      default: "public",
      index: true,
    },
    viewsCount: { type: Number, default: 0 },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

ProjectSchema.index({ title: "text", shortOverview: "text", industry: "text", clientName: "text" });
ProjectSchema.index({ visibility: 1, publishStatus: 1, order: 1, createdAt: -1 });
ProjectSchema.index({ clientId: 1, updatedAt: -1 });

export const Project: Model<IProject> =
  mongoose.models.Project || mongoose.model<IProject>("Project", ProjectSchema);
