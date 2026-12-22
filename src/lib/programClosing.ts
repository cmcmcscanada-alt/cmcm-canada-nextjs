export const PROGRAM_CLOSE_DELAY_MS = 10 * 60_000;
export const DEFAULT_PROGRAM_DURATION_MS = 120 * 60_000;

/** A program stays open for ten minutes after its effective end. */
export function isProgramOpen(program: { startsAt: string; endsAt?: string }, now: number) {
  const end = program.endsAt ? Date.parse(program.endsAt) : Date.parse(program.startsAt) + DEFAULT_PROGRAM_DURATION_MS;
  return now < end + PROGRAM_CLOSE_DELAY_MS;
}
