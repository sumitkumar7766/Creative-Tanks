import mongoose, { Schema, Document, Model } from "mongoose";

export interface IAchievement extends Document {
  title: string;
  slug: string;
  eventName: string;
  organizer: string;
  year: number;
  position: string;
  prizeAmount?: string;
  category: "winner" | "grand_finalist" | "runner_up" | "top_rank" | "innovation_award" | "recognition";
  problemStatement: string;
  solutionSummary: string;
  technologies: string[];
  teamLeader: string;
  teamMembers: string[];
  certificateImage: string;
  eventPhotos: string[];
  proofUrl?: string;
  description: string;
  featured: boolean;
  isPublished: boolean;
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
    year: { type: Number, required: true, default: 2026, index: true },
    position: { type: String, required: true },
    prizeAmount: { type: String },
    category: {
      type: String,
      enum: ["winner", "grand_finalist", "runner_up", "top_rank", "innovation_award", "recognition"],
      default: "winner",
      index: true,
    },
    problemStatement: { type: String, required: true },
    solutionSummary: { type: String, required: true },
    technologies: [{ type: String }],
    teamLeader: { type: String, required: true },
    teamMembers: [{ type: String }],
    certificateImage: { type: String, required: true },
    eventPhotos: [{ type: String }],
    proofUrl: { type: String },
    description: { type: String, required: true },
    featured: { type: Boolean, default: false, index: true },
    isPublished: { type: Boolean, default: true, index: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export const Achievement: Model<IAchievement> =
  mongoose.models.Achievement || mongoose.model<IAchievement>("Achievement", AchievementSchema);
