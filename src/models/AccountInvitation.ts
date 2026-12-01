import mongoose, { Schema, Document, Model } from "mongoose";

export interface IAccountInvitation extends Document {
  userType: "client" | "team";
  targetId: string;
  email: string;
  tokenHash: string;
  expiresAt: Date;
  revokedAt?: Date;
  usedAt?: Date;
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
}

const AccountInvitationSchema = new Schema<IAccountInvitation>(
  {
    userType: { type: String, enum: ["client", "team"], required: true, index: true },
    targetId: { type: String, required: true, index: true },
    email: { type: String, required: true, lowercase: true, trim: true, index: true },
    tokenHash: { type: String, required: true, unique: true, index: true },
    expiresAt: { type: Date, required: true },
    revokedAt: { type: Date },
    usedAt: { type: Date },
    createdBy: { type: String, required: true },
  },
  { timestamps: true }
);

export const AccountInvitation: Model<IAccountInvitation> =
  mongoose.models.AccountInvitation ||
  mongoose.model<IAccountInvitation>("AccountInvitation", AccountInvitationSchema);
