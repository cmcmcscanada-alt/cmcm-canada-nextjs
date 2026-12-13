import mongoose, { Schema } from "mongoose";

export type DevotionNotificationSubscriptionDoc = {
  _id: mongoose.Types.ObjectId;
  token: string;
  time: string;
  timeZone: string;
  lastNotifiedDate?: string;
  createdAt: Date;
  updatedAt: Date;
};

const schema = new Schema<DevotionNotificationSubscriptionDoc>(
  {
    token: { type: String, required: true, unique: true, trim: true },
    time: { type: String, required: true, match: /^\d{2}:\d{2}$/ },
    timeZone: { type: String, required: true, trim: true },
    lastNotifiedDate: { type: String, match: /^\d{4}-\d{2}-\d{2}$/ },
  },
  { timestamps: true },
);

export const DevotionNotificationSubscription =
  (mongoose.models.DevotionNotificationSubscription as mongoose.Model<DevotionNotificationSubscriptionDoc>) ||
  mongoose.model<DevotionNotificationSubscriptionDoc>("DevotionNotificationSubscription", schema);
