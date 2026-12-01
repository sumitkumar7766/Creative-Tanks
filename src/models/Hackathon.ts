import mongoose, { Schema, Document, Model } from "mongoose";

export const HACKATHON_STATUSES = [
  "Registered",
  "Preparing",
  "Participating",
  "Submitted",
  "Finalist",
  "Won",
  "Completed",
] as const;

export const HACKATHON_RESULTS = [
  "Winner",
  "First Place",
  "Second Place",
  "Third Place",
  "Finalist",
  "Grand Finalist",
  "Top Rank",
  "Special Award",
  "Participation",
  "Other",
] as const;

export interface IHackathon extends Document {
  name: string;
  organizer: string;
  eventLogo?: string;
  coverImage?: string;
  location: string;
  mode: "online" | "offline" | "hybrid";
  startDate?: Date;
  endDate?: Date;
  theme?: string;
  problemStatement?: string;
  teamName: string;
  members: { memberId: string; memberName: string; role: string }[];
  projectSubmitted?: string;
  technologies: string[];
  participationStatus: (typeof HACKATHON_STATUSES)[number];
  result: (typeof HACKATHON_RESULTS)[number];
  rank?: string;
  prize?: string;
  certificate?: string;
  proofUrl?: string;
  photos: string[];
  description?: string;
  approvalStatus: "pending" | "approved" | "rejected";
  submittedByMemberId?: string;
  createdAt: Date;
  updatedAt: Date;
}

const HackathonSchema = new Schema<IHackathon>(
  {
    name: { type: String, required: true, trim: true },
    organizer: { type: String, required: true, trim: true },
    eventLogo: { type: String },
    coverImage: { type: String },
    location: { type: String, default: "Online" },
    mode: { type: String, enum: ["online", "offline", "hybrid"], default: "hybrid" },
    startDate: { type: Date, index: true },
    endDate: { type: Date },
    theme: { type: String },
    problemStatement: { type: String },
    teamName: { type: String, default: "Creative Tanks" },
    members: [
      {
        memberId: { type: String, required: true },
        memberName: { type: String, required: true },
        role: { type: String, default: "Developer" },
      },
    ],
    projectSubmitted: { type: String },
    technologies: [{ type: String }],
    participationStatus: {
      type: String,
      enum: HACKATHON_STATUSES,
      default: "Participating",
      index: true,
    },
    result: { type: String, enum: HACKATHON_RESULTS, default: "Participation" },
    rank: { type: String },
    prize: { type: String },
    certificate: { type: String },
    proofUrl: { type: String },
    photos: [{ type: String }],
    description: { type: String },
    approvalStatus: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "approved",
      index: true,
    },
    submittedByMemberId: { type: String },
  },
  { timestamps: true }
);

export const Hackathon: Model<IHackathon> =
  mongoose.models.Hackathon || mongoose.model<IHackathon>("Hackathon", HackathonSchema);
