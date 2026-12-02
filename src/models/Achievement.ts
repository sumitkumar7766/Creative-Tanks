import mongoose, { Schema, Document, Model } from "mongoose";

export interface IAchievement extends Document {
  title: string;
  slug: string;
  eventName: string;
  organizer: string;
  eventDate?: Date;
  year: number;
  position: string;
  prizeAmount?: string;
  currency: string;
  category:
    | "winner"
    | "grand_finalist"
    | "runner_up"
    | "top_rank"
    | "innovation_award"
    | "recognition"
    | "hackathon"
    | "coding_competition"
    | "certification"
    | "open_source"
    | "research"
    | "project_milestone"
    | "award"
    | "other";
  competitionTheme?: string;
  problemStatement: string;
  solutionSummary: string;
  innovationDetails?: string;
  technologies: string[];
  teamLeader: string;
  teamMembers: string[];
  teamMemberIds: string[];
  memberId?: string;
  hackathonId?: string;
  certificateImage: string;
  certificates: string[];
  eventPhotos: string[];
  proofUrl?: string;
  linkedProject?: string;
  description: string;
  seoTitle?: string;
  metaDescription?: string;
  status: "draft" | "published" | "archived";
  verificationStatus: "draft" | "submitted" | "verified" | "rejected" | "public";
  verifiedBy?: string;
  verifiedAt?: Date;
  rejectionReason?: string;
  featured: boolean;
  isPublished: boolean;
  viewsCount: number;
  order: number;
  createdAt: Date;
  updatedAt: Date;
}

const AchievementSchema = new Schema<IAchievement>(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    eventName: { type: String, required: true },
    organizer: { type: String, required: true },
    eventDate: { type: Date },
    year: { type: Number, required: true, default: 2026, index: true },
    position: { type: String, required: true },
    prizeAmount: { type: String },
    currency: { type: String, default: "INR" },
    category: {
      type: String,
      enum: [
        "winner",
        "grand_finalist",
        "runner_up",
        "top_rank",
        "innovation_award",
        "recognition",
        "hackathon",
        "coding_competition",
        "certification",
        "open_source",
        "research",
        "project_milestone",
        "award",
        "other",
      ],
      default: "winner",
      index: true,
    },
    competitionTheme: { type: String },
    problemStatement: { type: String, required: true },
    solutionSummary: { type: String, required: true },
    innovationDetails: { type: String },
    technologies: [{ type: String }],
    teamLeader: { type: String, required: true },
    teamMembers: [{ type: String }],
    teamMemberIds: [{ type: String, index: true }],
    memberId: { type: String, index: true },
    hackathonId: { type: String, index: true },
    certificateImage: { type: String, default: "" },
    certificates: [{ type: String }],
    eventPhotos: [{ type: String }],
    proofUrl: { type: String },
    linkedProject: { type: String },
    description: { type: String, required: true },
    seoTitle: { type: String },
    metaDescription: { type: String },
    status: { type: String, enum: ["draft", "published", "archived"], default: "published", index: true },
    verificationStatus: {
      type: String,
      enum: ["draft", "submitted", "verified", "rejected", "public"],
      default: "verified",
      index: true,
    },
    verifiedBy: { type: String },
    verifiedAt: { type: Date },
    rejectionReason: { type: String },
    featured: { type: Boolean, default: false, index: true },
    isPublished: { type: Boolean, default: true, index: true },
    viewsCount: { type: Number, default: 0 },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

if (mongoose.models.Achievement && !mongoose.models.Achievement.schema.path("teamMemberIds")) {
  delete mongoose.models.Achievement;
}

export const Achievement: Model<IAchievement> =
  mongoose.models.Achievement || mongoose.model<IAchievement>("Achievement", AchievementSchema);
