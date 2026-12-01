import mongoose, { Schema, Document, Model } from "mongoose";

export interface IClient extends Document {
  name: string;
  company: string;
  clientType: "individual" | "startup" | "business" | "organization" | "institution" | "other";
  logo?: string;
  email: string;
  phone?: string;
  whatsapp?: string;
  website?: string;
  status: "active" | "inactive" | "completed" | "archived";
  linkedProjects: string[];
  linkedEnquiries: string[];
  communicationNotes: { note: string; author: string; createdAt: Date }[];
  notes?: string;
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
    email: { type: String, required: true, lowercase: true, trim: true, index: true },
    phone: { type: String },
    whatsapp: { type: String },
    website: { type: String },
    status: {
      type: String,
      enum: ["active", "inactive", "completed", "archived"],
      default: "active",
      index: true,
    },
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
    clientSince: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export const Client: Model<IClient> =
  mongoose.models.Client || mongoose.model<IClient>("Client", ClientSchema);
