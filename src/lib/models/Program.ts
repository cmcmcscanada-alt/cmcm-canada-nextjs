/**
 * A program posted by the admin: either a one-time program (a special service, a conference...) or
 * a repeating one (the weekly and monthly services). A repeating program is stored ONCE, with its
 * rule; /api/programs turns it into dated programs for the app.
 */
import mongoose, { Schema } from "mongoose";

export const FORMATS = ["in-person", "online", "hybrid"] as const;
export const PLATFORMS = ["youtube", "facebook", "instagram", "tiktok", "zoom"] as const;
export type Format = (typeof FORMATS)[number];
export type Platform = (typeof PLATFORMS)[number];

// How a repeating program repeats. Only the fields of its `kind` are used.
export type RecurrenceDoc = { kind: "daily" | "weekly" | "monthly-day" | "monthly-weekday"; weekdays?: number[]; day?: number; skipWeekdays?: number[]; ordinal?: number; weekday?: number };

export type ProgramDoc = {
  _id: mongoose.Types.ObjectId;
  title: string;
  theme?: string;
  recurring?: boolean;
  recurrence?: RecurrenceDoc;
  time?: string; // repeating programs: start time "HH:MM" (church time)
  durationMinutes?: number;
  dayTimes?: Record<string, { time: string; durationMinutes: number }>;
  seriesStart?: string; // repeating programs: first date "yyyy-mm-dd"
  seriesEnd?: string; // ...and the last date, if it ends
  skipDates?: string[]; // repeating programs: dates ("yyyy-mm-dd") when it does NOT happen
  skipMonths?: number[]; // repeating programs: months (1 = January ... 12) when it does NOT happen, every year
  timeZone?: string; // the time zone its times are in (empty = the church's)
  description?: string;
  imageUrl?: string;
  imagePublicId?: string;
  startsAt: Date;
  endsAt?: Date;
  expiresAt?: Date;
  format: Format;
  upcoming?: boolean;
  pinned?: boolean; // legacy field, read only while older records are migrated by edits
  location?: string;
  address?: string;
  locationResource?: mongoose.Types.ObjectId;
  platforms: Platform[];
  links?: Partial<Record<Platform, string>>;
  linksResource?: mongoose.Types.ObjectId;
};

export const programSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    theme: { type: String, trim: true },
    recurring: { type: Boolean, default: false },
    recurrence: {
      type: new Schema({ kind: { type: String, enum: ["daily", "weekly", "monthly-day", "monthly-weekday"], required: true }, weekdays: [Number], day: Number, skipWeekdays: [Number], ordinal: Number, weekday: Number }, { _id: false }),
    },
    time: String,
    durationMinutes: Number,
    dayTimes: { type: Schema.Types.Mixed },
    seriesStart: String,
    seriesEnd: String,
    skipDates: [String],
    skipMonths: [Number],
    timeZone: String,
    description: { type: String, trim: true },
    imageUrl: { type: String, trim: true, maxlength: 1000 },
    imagePublicId: { type: String, trim: true, maxlength: 255 },
    startsAt: { type: Date, required: true, index: true },
    endsAt: { type: Date },
    expiresAt: { type: Date },
    format: { type: String, enum: FORMATS, required: true },
    upcoming: { type: Boolean, default: false },
    pinned: { type: Boolean },
    location: { type: String, trim: true },
    address: { type: String, trim: true },
    locationResource: { type: Schema.Types.ObjectId, ref: "ReusableResource" },
    platforms: { type: [String], enum: PLATFORMS, default: [] },
    links: {
      youtube: String,
      facebook: String,
      instagram: String,
      tiktok: String,
      zoom: String,
    },
    linksResource: { type: Schema.Types.ObjectId, ref: "ReusableResource" },
  },
  { timestamps: true },
);

// MongoDB removes finite programs automatically when their two-day retention ends.
programSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

const cachedProgram = mongoose.models.Program as mongoose.Model<ProgramDoc> | undefined;
const cachedRecurrenceKinds = (cachedProgram?.schema.path("recurrence.kind") as unknown as { enumValues?: string[] } | undefined)?.enumValues;
// Next dev can keep an older compiled Mongoose model after a schema edit. Recompile it
// when the cached enum predates daily recurrence instead of validating against stale rules.
if (cachedProgram && !cachedRecurrenceKinds?.includes("daily")) mongoose.deleteModel("Program");

export const Program = (mongoose.models.Program as mongoose.Model<ProgramDoc>) || mongoose.model<ProgramDoc>("Program", programSchema);
const internationalProgramSchema = programSchema.clone();
internationalProgramSchema.path("locationResource").options.ref = "ReusableResource";
internationalProgramSchema.path("linksResource").options.ref = "ReusableResource";
export const InternationalProgram = (mongoose.models.InternationalProgram as mongoose.Model<ProgramDoc>) || mongoose.model<ProgramDoc>("InternationalProgram", internationalProgramSchema, "internationalprograms");
