import mongoose, { Schema } from "mongoose";
import { PLATFORMS, type Platform } from "./Program";

export type ReusableResourceDoc = {
  _id: mongoose.Types.ObjectId;
  kind: "location" | "links";
  name: string;
  location?: string;
  address?: string;
  links?: Partial<Record<Platform, string>>;
  createdAt: Date;
  updatedAt: Date;
};

export const reusableResourceSchema = new Schema({
  kind: { type: String, enum: ["location", "links"], required: true, index: true },
  name: { type: String, required: true, trim: true, maxlength: 120 },
  location: { type: String, trim: true, maxlength: 200 },
  address: { type: String, trim: true, maxlength: 300 },
  links: { youtube: String, facebook: String, instagram: String, tiktok: String, zoom: String },
}, { timestamps: true });

export const ReusableResource = (mongoose.models.ReusableResource as mongoose.Model<ReusableResourceDoc>) || mongoose.model<ReusableResourceDoc>("ReusableResource", reusableResourceSchema);
