/** A message sent from the website's Contact form. Read and handled in the admin (Messages). */
import mongoose, { Schema } from "mongoose";

export const CONTACT_STATUSES = ["new", "handled"] as const;
export type ContactStatus = (typeof CONTACT_STATUSES)[number];

export type ContactMessageDoc = {
  _id: mongoose.Types.ObjectId;
  name: string;
  email: string;
  phone?: string;
  branch?: string; // the branch the sender chose ("General enquiry" if none)
  message: string;
  status: ContactStatus;
  createdAt: Date;
};

const schema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    email: { type: String, required: true, trim: true, lowercase: true, maxlength: 200 },
    phone: { type: String, trim: true, maxlength: 40 },
    branch: { type: String, trim: true, maxlength: 120 },
    message: { type: String, required: true, trim: true, maxlength: 3000 },
    status: { type: String, enum: CONTACT_STATUSES, default: "new", index: true },
  },
  { timestamps: true },
);

export const ContactMessage = (mongoose.models.ContactMessage as mongoose.Model<ContactMessageDoc>) || mongoose.model<ContactMessageDoc>("ContactMessage", schema);
