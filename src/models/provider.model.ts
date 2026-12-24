import mongoose, { Schema, model } from "mongoose";
import { ProviderProfile } from "../lib/data-types";

const ProviderSchema = new Schema<ProviderProfile>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
    bio: { type: String, trim: true, maxlength: 1000 },
    categoryId: {
      type: Schema.Types.ObjectId,
      ref: "Category",
      required: true,
      unique: true,
    },
    skills: {
      type: [String],
      required: true,
      validate: {
        validator: (v: string[]) => Array.isArray(v) && v.length > 0,
        message: "At least one skill is required",
      },
    },
    experienceYears: { type: Number, required: true, min: 0, max: 80 },
    hourlyRate: { type: Number, min: 0 },
    city: { type: String, required: true, trim: true },
    address: { type: String, trim: true },
    nidNumber: { type: String, required: true, trim: true },
    nidImageUrl: { type: String, required: true },
    certificateUrl: { type: String },
    status: {
      type: String,
      enum: ["PENDING", "VERIFIED", "REJECTED", "SUSPENDED"],
      default: "PENDING",
    },
    ratingAvg: { type: Number, default: 0, min: 0, max: 5 },
    totalReviews: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true },
);

export const ProviderModel = model<ProviderProfile>(
  "ProviderProfile",
  ProviderSchema,
);

export default ProviderModel;
