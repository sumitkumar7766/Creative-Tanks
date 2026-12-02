import mongoose, { Schema, Document, Model } from "mongoose";

export const MEMBERSHIP_STATUSES = [
  "Invited",
  "Accepted",
  "Active",
  "Declined",
  "Removed",
  "Completed",
] as const;

export interface IEventMembership extends Document {
  eventId: string;
  memberId: string;
  memberName: string;
  memberAvatar?: string;
  memberDesignation?: string;
  memberSkills: string[];
  role: string;
  customRole?: string;
  isTeamLeader: boolean;
  isCoordinator: boolean;
  responsibilities: string;
  status: (typeof MEMBERSHIP_STATUSES)[number];
  permissions: {
    canCreateTasks: boolean;
    canAssignTasks: boolean;
    canEditAllTasks: boolean;
    canApproveTasks: boolean;
    canUploadDocs: boolean;
    canManageProject: boolean;
    canPostAnnouncements: boolean;
    canUpdateSubmissions: boolean;
    canViewSensitiveDocs: boolean;
  };
  invitedById?: string;
  invitedByName?: string;
  invitedAt: Date;
  respondedAt?: Date;
  removedAt?: Date;
  removalReason?: string;

  // Event-specific member result & certificate submission
  participationResult?: string;
  individualAward?: string;
  individualCertificateUrl?: string;
  individualProofUrl?: string;
  achievementVerificationStatus: "none" | "pending" | "verified" | "rejected";
  achievementVerifiedBy?: string;
  achievementVerifiedAt?: Date;
  shareableCardSlug?: string;

  createdAt: Date;
  updatedAt: Date;
}

const EventMembershipSchema = new Schema<IEventMembership>(
  {
    eventId: { type: String, required: true, index: true },
    memberId: { type: String, required: true, index: true },
    memberName: { type: String, required: true },
    memberAvatar: { type: String, default: "/images/logo.png" },
    memberDesignation: { type: String, default: "" },
    memberSkills: [{ type: String }],
    role: { type: String, required: true, default: "Developer" },
    customRole: { type: String, default: "" },
    isTeamLeader: { type: Boolean, default: false },
    isCoordinator: { type: Boolean, default: false },
    responsibilities: { type: String, default: "" },
    status: { type: String, enum: MEMBERSHIP_STATUSES, default: "Active", index: true },
    permissions: {
      canCreateTasks: { type: Boolean, default: true },
      canAssignTasks: { type: Boolean, default: false },
      canEditAllTasks: { type: Boolean, default: false },
      canApproveTasks: { type: Boolean, default: false },
      canUploadDocs: { type: Boolean, default: true },
      canManageProject: { type: Boolean, default: false },
      canPostAnnouncements: { type: Boolean, default: false },
      canUpdateSubmissions: { type: Boolean, default: false },
      canViewSensitiveDocs: { type: Boolean, default: false },
    },
    invitedById: { type: String },
    invitedByName: { type: String },
    invitedAt: { type: Date, default: Date.now },
    respondedAt: { type: Date },
    removedAt: { type: Date },
    removalReason: { type: String },

    participationResult: { type: String, default: "" },
    individualAward: { type: String, default: "" },
    individualCertificateUrl: { type: String, default: "" },
    individualProofUrl: { type: String, default: "" },
    achievementVerificationStatus: {
      type: String,
      enum: ["none", "pending", "verified", "rejected"],
      default: "none",
    },
    achievementVerifiedBy: { type: String },
    achievementVerifiedAt: { type: Date },
    shareableCardSlug: { type: String },
  },
  { timestamps: true }
);

EventMembershipSchema.index({ eventId: 1, memberId: 1 }, { unique: true });

export const EventMembership: Model<IEventMembership> =
  mongoose.models.EventMembership ||
  mongoose.model<IEventMembership>("EventMembership", EventMembershipSchema);
