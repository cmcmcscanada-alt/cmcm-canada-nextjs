/** A prayer request sent from the mobile app. Only `request` is required (anonymous is fine). */
import mongoose, { Schema } from "mongoose";

export const STATUSES = ["new", "prayed", "archived"] as const;
export type Status = (typeof STATUSES)[number];

export type PrayerRequestDoc = {
  _id: mongoose.Types.ObjectId;
  name?: string;
  contact?: string;
  request: string;
  status: Status;
  createdAt: Date;
};

const schema = new Schema(
  {
    name: { type: String, trim: true, maxlength: 100 },
    contact: { type: String, trim: true, maxlength: 200 },
    request: { type: String, required: true, trim: true, maxlength: 2000 },
    status: { type: String, enum: STATUSES, default: "new", index: true },
  },
  { timestamps: true },
);

export const PrayerRequest = (mongoose.models.PrayerRequest as mongoose.Model<PrayerRequestDoc>) || mongoose.model<PrayerRequestDoc>("PrayerRequest", schema);
