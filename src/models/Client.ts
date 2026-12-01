import mongoose, { Schema, Document, Model } from "mongoose";

export interface IClient extends Document {
  name: string;
  company: string;
  clientType: "individual" | "startup" | "business" | "organization" | "institution" | "other";
  logo?: string;
  avatar?: string;
  email: string;
  phone?: string;
  whatsapp?: string;
  website?: string;
  address?: string;
  status: "active" | "inactive" | "completed" | "archived";
  accountStatus: "pending_invitation" | "invited" | "active" | "suspended" | "archived";
  passwordHash?: string;
  emailVerified: boolean;
  portalEnabled: boolean;
  invitedAt?: Date;
  activatedAt?: Date;
  lastLogin?: Date;
  linkedProjects: string[];
  linkedEnquiries: string[];
  communicationNotes: { note: string; author: string; createdAt: Date }[];
  notes?: string;
  notificationPreferences: {
    portal: boolean;
    email: boolean;
    whatsapp: boolean;
  };
  clientSince: Date;
  createdAt: Date;
  updatedAt: Date;
}

const ClientSchema = new Schema<IClient>(
  {
    name: { type: String, required: true, trim: true },
    company: { type: String, required: true, trim: true },
    clientType: {
      type: String,
      enum: ["individual", "startup", "business", "organization", "institution", "other"],
      default: "startup",
    },
    logo: { type: String },
    avatar: { type: String },
    email: { type: String, required: true, lowercase: true, trim: true, index: true },
    phone: { type: String },
    whatsapp: { type: String },
    website: { type: String },
    address: { type: String },
    status: {
      type: String,
      enum: ["active", "inactive", "completed", "archived"],
      default: "active",
      index: true,
    },
    accountStatus: {
      type: String,
      enum: ["pending_invitation", "invited", "active", "suspended", "archived"],
      default: "pending_invitation",
      index: true,
    },
    passwordHash: { type: String },
    emailVerified: { type: Boolean, default: false },
    portalEnabled: { type: Boolean, default: true },
    invitedAt: { type: Date },
    activatedAt: { type: Date },
    lastLogin: { type: Date },
    linkedProjects: [{ type: String }],
    linkedEnquiries: [{ type: String }],
    communicationNotes: [
      {
        note: { type: String, required: true },
        author: { type: String, required: true },
        createdAt: { type: Date, default: Date.now },
      },
    ],
    notes: { type: String },
    notificationPreferences: {
      portal: { type: Boolean, default: true },
      email: { type: Boolean, default: true },
      whatsapp: { type: Boolean, default: false },
    },
    clientSince: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export const Client: Model<IClient> =
  mongoose.models.Client || mongoose.model<IClient>("Client", ClientSchema);
