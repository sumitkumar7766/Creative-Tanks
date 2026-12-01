import mongoose, { Schema, Document, Model } from "mongoose";

export interface ITeamMember extends Document {
  name: string;
  username?: string;
  email?: string;
  phone?: string;
  passwordHash?: string;
  designation: string;
  role?: string;
  avatar: string;
  bio: string;
  skills: string[];
  technologies: string[];
  linkedin?: string;
  github?: string;
  portfolioUrl?: string;
  joinedDate?: Date;
  accountStatus: "pending_invitation" | "invited" | "active" | "suspended" | "archived";
  availabilityStatus: "available" | "busy" | "overloaded" | "offline";
  maxActiveTasks: number;
  profileApproved: boolean;
  lastLogin?: Date;
  invitedAt?: Date;
  activatedAt?: Date;
  notificationPreferences: {
    portal: boolean;
    email: boolean;
  };
  order: number;
  isVisible: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const TeamMemberSchema = new Schema<ITeamMember>(
  {
    name: { type: String, required: true, trim: true },
    username: { type: String, lowercase: true, trim: true, unique: true, sparse: true, index: true },
    email: { type: String, lowercase: true, trim: true, unique: true, sparse: true, index: true },
    phone: { type: String },
    passwordHash: { type: String },
    designation: { type: String, required: true },
    role: { type: String },
    avatar: { type: String, required: true, default: "/images/logo.png" },
    bio: { type: String, required: true },
    skills: [{ type: String }],
    technologies: [{ type: String }],
    linkedin: { type: String },
    github: { type: String },
    portfolioUrl: { type: String },
    joinedDate: { type: Date, default: Date.now },
    accountStatus: {
      type: String,
      enum: ["pending_invitation", "invited", "active", "suspended", "archived"],
      default: "pending_invitation",
      index: true,
    },
    availabilityStatus: {
      type: String,
      enum: ["available", "busy", "overloaded", "offline"],
      default: "available",
    },
    maxActiveTasks: { type: Number, default: 6 },
    profileApproved: { type: Boolean, default: true },
    lastLogin: { type: Date },
    invitedAt: { type: Date },
    activatedAt: { type: Date },
    notificationPreferences: {
      portal: { type: Boolean, default: true },
      email: { type: Boolean, default: true },
    },
    order: { type: Number, default: 0 },
    isVisible: { type: Boolean, default: true, index: true },
  },
  { timestamps: true }
);

export const TeamMember: Model<ITeamMember> =
  mongoose.models.TeamMember || mongoose.model<ITeamMember>("TeamMember", TeamMemberSchema);
