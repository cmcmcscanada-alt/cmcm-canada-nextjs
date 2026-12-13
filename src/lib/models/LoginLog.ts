/**
 * A record of every sign-in attempt to the admin panel, successful or not (never the password).
 * Entries delete themselves after 90 days.
 */
import mongoose, { Schema } from "mongoose";

export type LoginReason = "wrong-password" | "unknown-email" | "rate-limited";

export type LoginLogDoc = {
  _id: mongoose.Types.ObjectId;
  email: string;
  success: boolean;
  reason?: LoginReason;
  location: string;
  userAgent: string;
  createdAt: Date;
};

const schema = new Schema({
  email: { type: String, required: true, trim: true, maxlength: 200 },
  success: { type: Boolean, required: true, index: true },
  reason: { type: String, enum: ["wrong-password", "unknown-email", "rate-limited"] },
  location: { type: String, default: "Unknown location", maxlength: 200 },
  userAgent: { type: String, default: "", maxlength: 300 },
  // `expires` makes MongoDB delete the entry 90 days after it was created.
  createdAt: { type: Date, default: Date.now, index: true, expires: 90 * 24 * 3600 },
});

export const LoginLog = (mongoose.models.LoginLog as mongoose.Model<LoginLogDoc>) || mongoose.model<LoginLogDoc>("LoginLog", schema);
