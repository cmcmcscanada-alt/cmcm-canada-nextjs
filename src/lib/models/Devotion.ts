/** One daily devotion. `date` ("2026-11-01", church time) is unique: one devotion per day. */
import mongoose, { Schema } from "mongoose";

export type DevotionDoc = {
  _id: mongoose.Types.ObjectId;
  date: string;
  theme: string;
  basicText: string;
  keyVerse: { text: string; reference: string };
  body: string[];
  prayers: string[];
};

const schema = new Schema(
  {
    date: { type: String, required: true, unique: true, match: /^\d{4}-\d{2}-\d{2}$/ },
    theme: { type: String, required: true, trim: true },
    basicText: { type: String, required: true, trim: true },
    keyVerse: {
      text: { type: String, required: true, trim: true },
      reference: { type: String, required: true, trim: true },
    },
    body: { type: [String], default: [] },
    prayers: { type: [String], default: [] },
  },
  { timestamps: true },
);

export const Devotion = (mongoose.models.Devotion as mongoose.Model<DevotionDoc>) || mongoose.model<DevotionDoc>("Devotion", schema);
