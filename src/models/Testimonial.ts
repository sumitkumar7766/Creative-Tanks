import mongoose, { Schema, Document, Model } from "mongoose";

export interface ITestimonial extends Document {
  clientName: string;
  designation: string;
  organization: string;
  testimonial: string;
  rating: number;
  avatar?: string;
  projectReference?: string;
  isApproved: boolean;
  isFeatured: boolean;
  order: number;
  createdAt: Date;
  updatedAt: Date;
}

const TestimonialSchema = new Schema<ITestimonial>(
  {
    clientName: { type: String, required: true },
    designation: { type: String, required: true },
    organization: { type: String, required: true },
    testimonial: { type: String, required: true },
    rating: { type: Number, default: 5, min: 1, max: 5 },
    avatar: { type: String },
    projectReference: { type: String },
    isApproved: { type: Boolean, default: true, index: true },
    isFeatured: { type: Boolean, default: false, index: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export const Testimonial: Model<ITestimonial> =
  mongoose.models.Testimonial || mongoose.model<ITestimonial>("Testimonial", TestimonialSchema);
