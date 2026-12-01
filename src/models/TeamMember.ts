import mongoose, { Schema, Document, Model } from "mongoose";

export interface ITeamMember extends Document {
  name: string;
  designation: string;
  role?: string;
  avatar: string;
  bio: string;
  skills: string[];
  linkedin?: string;
  github?: string;
  portfolioUrl?: string;
  order: number;
  isVisible: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const TeamMemberSchema = new Schema<ITeamMember>(
  {
    name: { type: String, required: true, trim: true },
    designation: { type: String, required: true },
    role: { type: String },
    avatar: { type: String, required: true },
    bio: { type: String, required: true },
    skills: [{ type: String }],
    linkedin: { type: String },
    github: { type: String },
    portfolioUrl: { type: String },
    order: { type: Number, default: 0 },
    isVisible: { type: Boolean, default: true, index: true },
  },
  { timestamps: true }
);

export const TeamMember: Model<ITeamMember> =
  mongoose.models.TeamMember || mongoose.model<ITeamMember>("TeamMember", TeamMemberSchema);
