import mongoose, { Schema, Document, Model } from "mongoose";

export interface IMediaAsset extends Document {
  publicId: string;
  filename: string;
  secureUrl: string;
  resourceType: "image" | "video" | "raw";
  format: string;
  width?: number;
  height?: number;
  bytes?: number;
  altText?: string;
  folder: string;
  tags: string[];
  uploadedBy?: string;
  createdAt: Date;
  updatedAt: Date;
}

const MediaAssetSchema = new Schema<IMediaAsset>(
  {
    publicId: { type: String, required: true, unique: true, index: true },
    filename: { type: String, default: "asset" },
    secureUrl: { type: String, required: true },
    resourceType: { type: String, default: "image" },
    format: { type: String, default: "webp" },
    width: { type: Number },
    height: { type: Number },
    bytes: { type: Number },
    altText: { type: String, default: "" },
    folder: { type: String, default: "creative-tanks/general", index: true },
    tags: [{ type: String }],
    uploadedBy: { type: String },
  },
  { timestamps: true }
);

export const MediaAsset: Model<IMediaAsset> =
  mongoose.models.MediaAsset || mongoose.model<IMediaAsset>("MediaAsset", MediaAssetSchema);
