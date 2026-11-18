import mongoose, { Schema, Document, Model } from "mongoose";

export interface IClient extends Document {
  name: string;
  company: string;
  logo?: string;
  email?: string;
  phone?: string;
  website?: string;
  status: "active" | "completed" | "lead";
  linkedProjects: string[];
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const ClientSchema = new Schema<IClient>(
  {
    name: { type: String, required: true },
    company: { type: String, required: true },
    logo: { type: String },
    email: { type: String },
    phone: { type: String },
    website: { type: String },
    status: { type: String, enum: ["active", "completed", "lead"], default: "active" },
    linkedProjects: [{ type: String }],
    notes: { type: String },
  },
  { timestamps: true }
);

export const Client: Model<IClient> =
  mongoose.models.Client || mongoose.model<IClient>("Client", ClientSchema);
