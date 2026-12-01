import mongoose, { Schema, Document, Model } from "mongoose";

export interface IAchievementCard extends Document {
  shareSlug: string;
  cardType: "hackathon_winner" | "achievement" | "project_contributor";
  style: "orange_black" | "minimal_white" | "premium_dark" | "cinematic_winner";
  format: "1080x1080" | "1200x630" | "1080x1350";
  memberId: string;
  memberName: string;
  sourceId: string;
  title: string;
  subtitle: string;
  eventOrOrg: string;
  positionOrRole: string;
  projectTitle?: string;
  dateLabel: string;
  technologies: string[];
  verified: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const AchievementCardSchema = new Schema<IAchievementCard>(
  {
    shareSlug: { type: String, required: true, unique: true, index: true },
    cardType: {
      type: String,
      enum: ["hackathon_winner", "achievement", "project_contributor"],
      required: true,
    },
    style: {
      type: String,
      enum: ["orange_black", "minimal_white", "premium_dark", "cinematic_winner"],
      default: "orange_black",
    },
    format: { type: String, enum: ["1080x1080", "1200x630", "1080x1350"], default: "1080x1080" },
    memberId: { type: String, required: true, index: true },
    memberName: { type: String, required: true },
    sourceId: { type: String, required: true },
    title: { type: String, required: true },
    subtitle: { type: String, default: "" },
    eventOrOrg: { type: String, required: true },
    positionOrRole: { type: String, required: true },
    projectTitle: { type: String },
    dateLabel: { type: String, default: "2026" },
    technologies: [{ type: String }],
    verified: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const AchievementCard: Model<IAchievementCard> =
  mongoose.models.AchievementCard ||
  mongoose.model<IAchievementCard>("AchievementCard", AchievementCardSchema);
