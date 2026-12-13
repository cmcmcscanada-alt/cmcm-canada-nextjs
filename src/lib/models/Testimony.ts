/** A testimony submitted through the website Resources page. */
import mongoose, { Schema } from "mongoose";

export const TESTIMONY_STATUSES = ["new", "reviewed"] as const;
export type TestimonyStatus = (typeof TESTIMONY_STATUSES)[number];

export type TestimonyDoc = {
  _id: mongoose.Types.ObjectId;
  name?: string;
  email?: string;
  testimony: string;
  permissionToShare: boolean;
  status: TestimonyStatus;
  createdAt: Date;
};

const schema = new Schema(
  {
    name: { type: String, trim: true, maxlength: 100 },
    email: { type: String, trim: true, lowercase: true, maxlength: 200 },
    testimony: { type: String, required: true, trim: true, maxlength: 3000 },
    permissionToShare: { type: Boolean, default: false },
    status: { type: String, enum: TESTIMONY_STATUSES, default: "new", index: true },
  },
  { timestamps: true },
);

export const Testimony = (mongoose.models.Testimony as mongoose.Model<TestimonyDoc>) || mongoose.model<TestimonyDoc>("Testimony", schema);
