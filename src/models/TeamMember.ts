import mongoose, { Schema, Document, Model } from "mongoose";

export type VisibilityState = "public" | "private";
export type ApprovalState = "pending" | "approved" | "rejected";

export interface ITeamSkillItem {
  id: string;
  name: string;
  category: "language" | "framework" | "tool" | "soft" | "technical";
  proficiency: "Beginner" | "Intermediate" | "Advanced" | "Expert";
  visibility: VisibilityState;
  approvalStatus: ApprovalState;
}

export interface ITeamEducationItem {
  id: string;
  institution: string;
  degree: string;
  specialization?: string;
  startYear: string;
  graduationYear: string;
  description?: string;
  visibility: VisibilityState;
  approvalStatus: ApprovalState;
}

export interface ITeamExperienceItem {
  id: string;
  company: string;
  designation: string;
  employmentType: "Full-time" | "Part-time" | "Internship" | "Freelance" | "Contract";
  duration: string;
  responsibilities: string;
  visibility: VisibilityState;
  approvalStatus: ApprovalState;
}

export interface ITeamProjectItem {
  id: string;
  name: string;
  description: string;
  assignedRole: string;
  contribution: string;
  technologies: string[];
  githubUrl?: string;
  liveUrl?: string;
  images: string[];
  visibility: VisibilityState;
  approvalStatus: ApprovalState;
}

export interface ITeamAchievementItem {
  id: string;
  title: string;
  category: string;
  organizer: string;
  rank?: string;
  award?: string;
  date?: string;
  certificateUrl?: string;
  proofUrl?: string;
  visibility: VisibilityState;
  approvalStatus: ApprovalState;
}

export interface ISectionPolicy {
  visibility: VisibilityState;
  approvalStatus: ApprovalState;
}

export interface ITeamMember extends Document {
  name: string;
  username?: string;
  email?: string;
  phone?: string;
  passwordHash?: string;
  designation: string;
  role?: string;
  location?: string;
  experienceLevel?: "Junior" | "Mid-Level" | "Senior" | "Lead" | "Principal";
  specialization?: string;
  avatar: string;
  bio: string;
  skills: string[];
  technologies: string[];
  programmingLanguages: string[];
  frameworks: string[];
  tools: string[];
  softSkills: string[];
  skillItems: ITeamSkillItem[];
  education: ITeamEducationItem[];
  experience: ITeamExperienceItem[];
  profileProjects: ITeamProjectItem[];
  profileAchievements: ITeamAchievementItem[];
  linkedin?: string;
  github?: string;
  portfolioUrl?: string;
  twitter?: string;
  instagram?: string;
  otherSocials?: { label: string; url: string }[];
  joinedDate?: Date;
  accountStatus: "pending_invitation" | "invited" | "active" | "suspended" | "archived";
  availabilityStatus: "available" | "busy" | "overloaded" | "offline";
  availabilityLabel: "Available" | "Busy" | "Not Available" | "Open to Collaboration";
  preferredWorkAreas: string[];
  maxActiveTasks: number;
  sectionPrivacy: {
    personal: ISectionPolicy;
    skills: ISectionPolicy;
    education: ISectionPolicy;
    experience: ISectionPolicy;
    projects: ISectionPolicy;
    achievements: ISectionPolicy;
    socialLinks: ISectionPolicy;
  };
  profileApproved: boolean;
  profileReviewStatus: "draft" | "pending" | "approved" | "rejected";
  profileReviewNote?: string;
  profileCompletion: number;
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

const SectionPolicySchema = {
  visibility: { type: String, enum: ["public", "private"], default: "public" },
  approvalStatus: { type: String, enum: ["pending", "approved", "rejected"], default: "pending" },
};

const TeamMemberSchema = new Schema<ITeamMember>(
  {
    name: { type: String, required: true, trim: true },
    username: { type: String, lowercase: true, trim: true, unique: true, sparse: true, index: true },
    email: { type: String, lowercase: true, trim: true, unique: true, sparse: true, index: true },
    phone: { type: String },
    passwordHash: { type: String },
    designation: { type: String, required: true },
    role: { type: String },
    location: { type: String, default: "" },
    experienceLevel: {
      type: String,
      enum: ["Junior", "Mid-Level", "Senior", "Lead", "Principal"],
      default: "Mid-Level",
    },
    specialization: { type: String, default: "" },
    avatar: { type: String, required: true, default: "/images/logo.png" },
    bio: { type: String, required: true },
    skills: [{ type: String }],
    technologies: [{ type: String }],
    programmingLanguages: [{ type: String }],
    frameworks: [{ type: String }],
    tools: [{ type: String }],
    softSkills: [{ type: String }],
    skillItems: [
      {
        id: { type: String, required: true },
        name: { type: String, required: true },
        category: {
          type: String,
          enum: ["language", "framework", "tool", "soft", "technical"],
          default: "technical",
        },
        proficiency: {
          type: String,
          enum: ["Beginner", "Intermediate", "Advanced", "Expert"],
          default: "Advanced",
        },
        visibility: { type: String, enum: ["public", "private"], default: "public" },
        approvalStatus: { type: String, enum: ["pending", "approved", "rejected"], default: "pending" },
      },
    ],
    education: [
      {
        id: { type: String, required: true },
        institution: { type: String, required: true },
        degree: { type: String, required: true },
        specialization: { type: String, default: "" },
        startYear: { type: String, default: "" },
        graduationYear: { type: String, default: "" },
        description: { type: String, default: "" },
        visibility: { type: String, enum: ["public", "private"], default: "public" },
        approvalStatus: { type: String, enum: ["pending", "approved", "rejected"], default: "pending" },
      },
    ],
    experience: [
      {
        id: { type: String, required: true },
        company: { type: String, required: true },
        designation: { type: String, required: true },
        employmentType: {
          type: String,
          enum: ["Full-time", "Part-time", "Internship", "Freelance", "Contract"],
          default: "Full-time",
        },
        duration: { type: String, default: "" },
        responsibilities: { type: String, default: "" },
        visibility: { type: String, enum: ["public", "private"], default: "public" },
        approvalStatus: { type: String, enum: ["pending", "approved", "rejected"], default: "pending" },
      },
    ],
    profileProjects: [
      {
        id: { type: String, required: true },
        name: { type: String, required: true },
        description: { type: String, default: "" },
        assignedRole: { type: String, default: "" },
        contribution: { type: String, default: "" },
        technologies: [{ type: String }],
        githubUrl: { type: String, default: "" },
        liveUrl: { type: String, default: "" },
        images: [{ type: String }],
        visibility: { type: String, enum: ["public", "private"], default: "public" },
        approvalStatus: { type: String, enum: ["pending", "approved", "rejected"], default: "pending" },
      },
    ],
    profileAchievements: [
      {
        id: { type: String, required: true },
        title: { type: String, required: true },
        category: { type: String, default: "Hackathon" },
        organizer: { type: String, default: "" },
        rank: { type: String, default: "" },
        award: { type: String, default: "" },
        date: { type: String, default: "" },
        certificateUrl: { type: String, default: "" },
        proofUrl: { type: String, default: "" },
        visibility: { type: String, enum: ["public", "private"], default: "public" },
        approvalStatus: { type: String, enum: ["pending", "approved", "rejected"], default: "pending" },
      },
    ],
    linkedin: { type: String },
    github: { type: String },
    portfolioUrl: { type: String },
    twitter: { type: String },
    instagram: { type: String },
    otherSocials: [{ label: { type: String }, url: { type: String } }],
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
    availabilityLabel: {
      type: String,
      enum: ["Available", "Busy", "Not Available", "Open to Collaboration"],
      default: "Available",
    },
    preferredWorkAreas: [{ type: String }],
    maxActiveTasks: { type: Number, default: 6 },
    sectionPrivacy: {
      personal: SectionPolicySchema,
      skills: SectionPolicySchema,
      education: SectionPolicySchema,
      experience: SectionPolicySchema,
      projects: SectionPolicySchema,
      achievements: SectionPolicySchema,
      socialLinks: SectionPolicySchema,
    },
    profileApproved: { type: Boolean, default: true },
    profileReviewStatus: {
      type: String,
      enum: ["draft", "pending", "approved", "rejected"],
      default: "approved",
      index: true,
    },
    profileReviewNote: { type: String, default: "" },
    profileCompletion: { type: Number, default: 30, min: 0, max: 100 },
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

if (mongoose.models.TeamMember && !mongoose.models.TeamMember.schema.path("profileReviewStatus")) {
  delete mongoose.models.TeamMember;
}

export const TeamMember: Model<ITeamMember> =
  mongoose.models.TeamMember || mongoose.model<ITeamMember>("TeamMember", TeamMemberSchema);
