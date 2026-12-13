/**
 * A saved copy of a Bible passage, so each passage is fetched from the free Bible API only once
 * and is served from our own database after that (scripture never changes, so entries never expire).
 */
import mongoose, { Schema } from "mongoose";

export type BibleCacheDoc = {
  _id: mongoose.Types.ObjectId;
  key: string; // "kjv|psalm 103:1-6"
  reference: string; // the API's own spelling: "Psalm 103:1-6"
  translation: string; // "kjv"
  verses: { chapter: number; verse: number; text: string }[];
};

const schema = new Schema(
  {
    key: { type: String, required: true, unique: true },
    reference: { type: String, required: true },
    translation: { type: String, required: true },
    verses: [{ _id: false, chapter: Number, verse: Number, text: String }],
  },
  { timestamps: true },
);

export const BibleCache = (mongoose.models.BibleCache as mongoose.Model<BibleCacheDoc>) || mongoose.model<BibleCacheDoc>("BibleCache", schema);
