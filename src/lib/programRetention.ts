import mongoose from "mongoose";
import { Program, type ProgramDoc } from "@/lib/models/Program";
import { localToUtc } from "@/lib/time";

const DEFAULT_DURATION_MINUTES = 120;
const RETENTION_MS = 2 * 24 * 60 * 60 * 1000;
const expiryIndexes = new WeakMap<object, Promise<string>>();

type RetentionFields = Pick<ProgramDoc, "_id" | "recurring" | "startsAt" | "endsAt" | "durationMinutes" | "dayTimes" | "seriesEnd" | "time" | "timeZone">;

/** The effective end of a one-time program or the last occurrence in a bounded series. */
export function programEndTime(program: RetentionFields, fallbackTimeZone?: string): Date | null {
  if (program.recurring) {
    if (!program.seriesEnd) return null;
    const lastDate = new Date(`${program.seriesEnd}T12:00:00Z`);
    const lastSchedule = program.dayTimes?.[String(lastDate.getUTCDay())];
    const lastStart = localToUtc(`${program.seriesEnd}T${lastSchedule?.time ?? program.time ?? "00:00"}`, program.timeZone || fallbackTimeZone);
    return new Date(lastStart.getTime() + (lastSchedule?.durationMinutes ?? program.durationMinutes ?? DEFAULT_DURATION_MINUTES) * 60_000);
  }
  return program.endsAt ?? new Date(program.startsAt.getTime() + DEFAULT_DURATION_MINUTES * 60_000);
}

export function programExpiresAt(program: RetentionFields, fallbackTimeZone?: string): Date | null {
  const end = programEndTime(program, fallbackTimeZone);
  return end ? new Date(end.getTime() + RETENTION_MS) : null;
}

/** Backfill finite programs created before expiresAt existed, then eagerly clear expired rows. */
export async function applyProgramRetention(now = new Date(), model: mongoose.Model<ProgramDoc> = Program, fallbackTimeZone?: string) {
  // Ensure MongoDB's TTL worker can delete finite programs even if production
  // has Mongoose automatic index creation disabled.
  let expiryIndex = expiryIndexes.get(model);
  if (!expiryIndex) {
    expiryIndex = model.collection.createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 });
    expiryIndexes.set(model, expiryIndex);
  }
  await expiryIndex;

  const legacy = await model.find({
    expiresAt: { $exists: false },
    $or: [
      { recurring: { $ne: true } },
      { recurring: true, seriesEnd: { $exists: true, $ne: "" } },
    ],
  })
    .select("_id recurring startsAt endsAt durationMinutes dayTimes seriesEnd time timeZone")
    .lean();

  if (legacy.length) {
    await model.bulkWrite(
      legacy.flatMap((program) => {
        const expiresAt = programExpiresAt(program, fallbackTimeZone);
        return expiresAt
          ? [{ updateOne: { filter: { _id: program._id, expiresAt: { $exists: false } }, update: { $set: { expiresAt } } } }]
          : [];
      }),
      { ordered: false },
    );
  }

  await model.deleteMany({ expiresAt: { $lte: now } });
}
