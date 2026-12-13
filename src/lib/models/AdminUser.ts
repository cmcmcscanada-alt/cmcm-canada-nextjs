/** People who can log in to the admin panel. Passwords are stored only as bcrypt hashes. */
import mongoose, { Schema } from "mongoose";

export type AdminUserDoc = { _id: mongoose.Types.ObjectId; email: string; passwordHash: string; role: "owner" | "editor" };

const schema = new Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ["owner", "editor"], default: "editor" },
  },
  { timestamps: true },
);

export const AdminUser = (mongoose.models.AdminUser as mongoose.Model<AdminUserDoc>) || mongoose.model<AdminUserDoc>("AdminUser", schema);
