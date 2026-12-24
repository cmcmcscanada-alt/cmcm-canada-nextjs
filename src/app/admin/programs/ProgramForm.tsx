"use client";
/**
 * The program form, for one-time programs and for repeating ones (daily, weekly, or monthly).
 *   Repeats: does not repeat / every day / every week / every month on a date or weekday.
 * The place fields appear for in-person and hybrid programs; the online platform fields appear for
 * online and hybrid programs. A platform can be ticked before its link exists: the app then shows
 * "Link coming soon" and unlocks the link once it is added.
 */
import Link from "next/link";
import { useActionState, useRef, useState } from "react";
import type { ProgramFormState } from "./actions";
import { btnOutline, btnPrimary, Card, Field, inputCls } from "@/components/ui";
import { TIME_ZONES } from "@/lib/timezones";
import type { ReusableResourceOption } from "@/lib/reusableResources";

export type ProgramFormValues = {
  title: string;
  theme: string;
  description: string;
  imageUrl: string;
  imagePublicId: string;
  repeat: "none" | "daily" | "weekly" | "monthly-day" | "monthly-weekday";
  // one-time programs
  start: string; // "2026-11-08T19:00", church time
  end: string;
  // repeating programs
  weekdays: number[]; // 0 = Sunday
  day: string;
  skipWeekdays: number[];
  ordinal: string; // "1".."4" or "-1" for the last
  weekday: string;
  time: string; // "09:00"
  endTime: string;
  dayTimes: Record<string, { time: string; endTime: string }>;
  seriesStart: string; // "2026-11-08"
  seriesEnd: string;
  skipDates: string[]; // dates it does not happen ("2026-12-25")
  skipMonths: number[]; // months it does not happen in, every year (1 = January)
  timeZone: string; // "" = church time
  // where, and online
  format: "in-person" | "online" | "hybrid";
  location: string;
  address: string;
  locationResource: string;
  platforms: string[];
  links: Record<string, string>;
  linksResource: string;
};

// "2026-12-25" -> "Fri, Dec 25, 2026" (for the chips).
const prettyDate = (ymd: string) => {
  const [y, m, d] = ymd.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", year: "numeric" });
};

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const addMinutes = (time: string, minutes: number) => {
  const total = (Number(time.slice(0, 2)) * 60 + Number(time.slice(3)) + minutes) % (24 * 60);
  return `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
};
const durationBetween = (start: string, end: string) => {
  if (!end) return 120;
  const minutes = Number(end.slice(0, 2)) * 60 + Number(end.slice(3)) - Number(start.slice(0, 2)) * 60 - Number(start.slice(3));
  return minutes <= 0 ? minutes + 24 * 60 : minutes;
};
const PLATFORMS = [
  { key: "youtube", label: "YouTube" },
  { key: "facebook", label: "Facebook" },
  { key: "instagram", label: "Instagram" },
  { key: "tiktok", label: "TikTok" },
  { key: "zoom", label: "Zoom" },
];

export function ProgramForm({ action, initial, submitLabel, resources, basePath = "/admin/programs" }: { action: (prev: ProgramFormState, formData: FormData) => Promise<ProgramFormState>; initial: ProgramFormValues; submitLabel: string; resources: ReusableResourceOption[]; basePath?: string }) {
  const [state, formAction, pending] = useActionState(action, undefined);
  const [imageUrl, setImageUrl] = useState(initial.imageUrl);
  const [imagePublicId, setImagePublicId] = useState(initial.imagePublicId);
  const [imageUploading, setImageUploading] = useState(false);
  const [imageError, setImageError] = useState("");
  const imageInput = useRef<HTMLInputElement>(null);
  const [repeat, setRepeat] = useState(initial.repeat);
  const [weekdays, setWeekdays] = useState(initial.weekdays);
  const [overrideDays, setOverrideDays] = useState(Object.keys(initial.dayTimes).map(Number));
  const [baseTime, setBaseTime] = useState(initial.time);
  const [baseEndTime, setBaseEndTime] = useState(initial.endTime);
  const [format, setFormat] = useState(initial.format);
  const [checked, setChecked] = useState<string[]>(initial.platforms);
  const [locationResource, setLocationResource] = useState(initial.locationResource);
  const [location, setLocation] = useState(initial.location);
  const [address, setAddress] = useState(initial.address);
  const [linksResource, setLinksResource] = useState(initial.linksResource);
  const [linkValues, setLinkValues] = useState(initial.links);
  // Repeating programs: the dates it is skipped on, and the date being typed to add.
  const [skips, setSkips] = useState<string[]>(initial.skipDates);
  const [pendingSkip, setPendingSkip] = useState("");
  const addSkip = () => {
    if (pendingSkip && !skips.includes(pendingSkip)) setSkips((s) => [...s, pendingSkip].sort());
    setPendingSkip("");
  };
  const inPerson = format !== "online";
  const online = format !== "in-person";

  const uploadImage = async (file?: File) => {
    if (!file) return;
    setImageError("");
    if (!file.type.startsWith("image/")) {
      setImageError("Choose an image file.");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setImageError("Choose an image smaller than 10 MB.");
      return;
    }

    setImageUploading(true);
    try {
      const signedResponse = await fetch("/api/admin/cloudinary-signature", { method: "POST" });
      const signed = await signedResponse.json();
      if (!signedResponse.ok) throw new Error(signed.error || "Couldn’t prepare the Cloudinary upload.");

      const uploadData = new FormData();
      uploadData.append("file", file);
      uploadData.append("api_key", signed.apiKey);
      uploadData.append("timestamp", String(signed.timestamp));
      uploadData.append("signature", signed.signature);
      uploadData.append("public_id", signed.publicId);
      uploadData.append(signed.folderParameter, signed.folder);
      uploadData.append("overwrite", "false");

      const uploadResponse = await fetch(`https://api.cloudinary.com/v1_1/${encodeURIComponent(signed.cloudName)}/image/upload`, {
        method: "POST",
        body: uploadData,
      });
      const uploaded = await uploadResponse.json();
      if (!uploadResponse.ok) throw new Error(uploaded.error?.message || "Cloudinary couldn’t upload this image.");
      setImageUrl(uploaded.secure_url);
      setImagePublicId(uploaded.public_id);
    } catch (error) {
      setImageError(error instanceof Error ? error.message : "Image upload failed. Try again.");
    } finally {
      setImageUploading(false);
      if (imageInput.current) imageInput.current.value = "";
    }
  };

  return (
    <form action={formAction} className="space-y-6">
      <Card className="space-y-4">
        <Field label="Title">
          <input name="title" defaultValue={initial.title} required className={inputCls} />
        </Field>
        <Field label="Theme" hint="Optional. Shown in the app under the title.">
          <input name="theme" defaultValue={initial.theme} className={inputCls} />
        </Field>
        <Field label="Description" hint="Optional.">
          <textarea name="description" defaultValue={initial.description} rows={3} className={inputCls} />
        </Field>
        <Field label="Program image" hint="Optional. Upload an image directly from your device. It will be saved to Cloudinary.">
          <input type="hidden" name="imageUrl" value={imageUrl} />
          <input type="hidden" name="imagePublicId" value={imagePublicId} />
          {imageUrl ? (
            <div className="mb-3 flex flex-wrap items-center gap-3">
              {/* Cloudinary hosts these public program images; the preview is only shown in admin. */}
              <img src={imageUrl} alt="Current program" className="h-24 w-24 rounded-lg border border-slate-200 object-cover" />
              <button type="button" className={btnOutline} disabled={imageUploading || pending} onClick={() => { setImageUrl(""); setImagePublicId(""); }}>
                Remove image
              </button>
            </div>
          ) : null}
          <input
            ref={imageInput}
            type="file"
            accept="image/*"
            disabled={imageUploading || pending}
            onChange={(event) => uploadImage(event.currentTarget.files?.[0])}
            className={inputCls}
            aria-label="Choose program image"
          />
          {imageUploading ? <p role="status" className="mt-2 text-sm text-slate-600">Uploading image to Cloudinary…</p> : null}
          {imageError ? <p role="alert" className="mt-2 text-sm text-red-700">{imageError}</p> : null}
        </Field>
      </Card>

      <Card className="space-y-4">
        <h2 className="font-medium text-[#0B1F44]">When</h2>
        <Field label="Repeats">
          <select name="repeat" value={repeat} onChange={(e) => setRepeat(e.target.value as ProgramFormValues["repeat"])} className={inputCls}>
            <option value="none">Does not repeat (one-time program)</option>
            <option value="daily">Every day</option>
            <option value="weekly">Every week</option>
            <option value="monthly-day">Every month, on a date (like the 1st)</option>
            <option value="monthly-weekday">Every month, on a weekday (like the last Friday)</option>
          </select>
        </Field>

        <Field label="Time zone of the times below" hint="Choose Nigeria time for something fixed to Nigerian time: it then moves by an hour in Toronto when Toronto's clocks change. People always see it in their own time.">
          <select name="timeZone" defaultValue={initial.timeZone} className={inputCls}>
            {TIME_ZONES.filter((zone) => basePath === "/admin/international" ? !!zone.value : zone.value !== "America/Toronto").map((z) => <option key={z.value} value={z.value}>{z.value === "" ? "Church time" : z.label}</option>)}
          </select>
        </Field>

        {repeat === "none" ? (
          <>
            <div className="grid gap-4 md:grid-cols-2">
              <Field label="Starts">
                <input type="datetime-local" name="start" defaultValue={initial.start} required className={inputCls} />
              </Field>
              <Field label="Ends" hint="Optional. Without it the app assumes 2 hours.">
                <input type="datetime-local" name="end" defaultValue={initial.end} className={inputCls} />
              </Field>
            </div>
            <p className="rounded-lg bg-slate-50 p-3 text-sm text-slate-600">One-time programs appear under Upcoming in the app.</p>
          </>
        ) : (
          <>
            {repeat === "weekly" ? (
              <div>
                <span className="mb-1 block text-sm font-medium text-slate-800">On which days?</span>
                <div className="flex flex-wrap gap-x-5 gap-y-2">
                  {DAYS.map((d, i) => (
                    <label key={d} className="flex items-center gap-2 text-sm text-slate-800">
                      <input type="checkbox" name={`weekday_${i}`} checked={weekdays.includes(i)} onChange={(event) => setWeekdays((current) => event.target.checked ? [...current, i].sort() : current.filter((day) => day !== i))} />
                      {d}
                    </label>
                  ))}
                </div>
              </div>
            ) : null}

            {repeat === "daily" || repeat === "weekly" ? (
              <div className="mt-4 space-y-3 rounded-lg bg-slate-50 p-3">
                <p className="text-sm text-slate-600">Set different times for specific days if needed. Other days use the main times above.</p>
                {(repeat === "daily" ? DAYS.map((_, day) => day) : weekdays).map((day) => {
                  const dayTime = initial.dayTimes[String(day)];
                  const hasOverride = overrideDays.includes(day);
                  return (
                    <div key={day} className="grid items-center gap-2 sm:grid-cols-[8rem_1fr_1fr]">
                      <label className="flex items-center gap-2 text-sm font-medium text-slate-800"><input type="checkbox" checked={hasOverride} onChange={(event) => setOverrideDays((current) => event.target.checked ? [...current, day].sort() : current.filter((item) => item !== day))} />{DAYS[day]}</label>
                      {hasOverride ? <>
                        <label className="text-xs text-slate-600">Starts at<input type="time" name={`weekdayTime_${day}`} defaultValue={dayTime?.time ?? baseTime} className={`${inputCls} mt-1`} /></label>
                        <label className="text-xs text-slate-600">Ends at<input type="time" name={`weekdayEndTime_${day}`} defaultValue={dayTime?.endTime ?? addMinutes(dayTime?.time ?? baseTime, durationBetween(baseTime, baseEndTime))} className={`${inputCls} mt-1`} /></label>
                      </> : <span className="text-xs text-slate-500 sm:col-span-2">Uses the main times</span>}
                    </div>
                  );
                })}
              </div>
            ) : null}

            {repeat === "monthly-day" ? (
              <>
                <Field label="Day of the month" hint="1 to 31. In a month without that day, it is skipped.">
                  <input type="number" name="day" min={1} max={31} defaultValue={initial.day || "1"} className={`${inputCls} md:w-40`} />
                </Field>
                <div>
                  <span className="mb-1 block text-sm font-medium text-slate-800">Skip it when that day is a…</span>
                  <div className="flex flex-wrap gap-x-5 gap-y-2">
                    {DAYS.map((d, i) => (
                      <label key={d} className="flex items-center gap-2 text-sm text-slate-800">
                        <input type="checkbox" name={`skip_${i}`} defaultChecked={initial.skipWeekdays.includes(i)} />
                        {d}
                      </label>
                    ))}
                  </div>
                </div>
              </>
            ) : null}

            {repeat === "monthly-weekday" ? (
              <div className="grid gap-4 md:grid-cols-2">
                <Field label="Which one?">
                  <select name="ordinal" defaultValue={initial.ordinal || "1"} className={inputCls}>
                    <option value="1">First</option>
                    <option value="2">Second</option>
                    <option value="3">Third</option>
                    <option value="4">Fourth</option>
                    <option value="-1">Last</option>
                  </select>
                </Field>
                <Field label="Weekday">
                  <select name="weekday" defaultValue={initial.weekday || "5"} className={inputCls}>
                    {DAYS.map((d, i) => <option key={d} value={i}>{d}</option>)}
                  </select>
                </Field>
              </div>
            ) : null}

            <div className="grid gap-4 md:grid-cols-2">
              <Field label="Starts at">
                <input type="time" name="time" defaultValue={initial.time} onChange={(event) => setBaseTime(event.target.value)} required className={inputCls} />
              </Field>
              <Field label="Ends at" hint="Optional. Without it the app assumes 2 hours.">
                <input type="time" name="endTime" defaultValue={initial.endTime} onChange={(event) => setBaseEndTime(event.target.value)} className={inputCls} />
              </Field>
              <Field label="First date" hint="It never happens before this day.">
                <input type="date" name="seriesStart" defaultValue={initial.seriesStart} required className={inputCls} />
              </Field>
              <Field label="Last date" hint={repeat === "daily" ? "Required for a daily program." : "Optional. Leave empty to repeat forever."}>
                <input type="date" name="seriesEnd" defaultValue={initial.seriesEnd} required={repeat === "daily"} className={inputCls} />
              </Field>
            </div>

            {/* Months it takes a break in, every year (for example no service in August). */}
            <div>
              <span className="mb-1 block text-sm font-medium text-slate-800">Skip these months</span>
              <p className="mb-2 text-xs text-slate-500">It will not happen at all in the months you tick, every year. Works for every kind of repeat, such as the last Friday of the month.</p>
              <div className="grid grid-cols-2 gap-x-5 gap-y-2 sm:grid-cols-3 md:grid-cols-4">
                {MONTHS.map((m, i) => (
                  <label key={m} className="flex items-center gap-2 text-sm text-slate-800">
                    <input type="checkbox" name={`skipMonth_${i + 1}`} defaultChecked={initial.skipMonths.includes(i + 1)} />
                    {m}
                  </label>
                ))}
              </div>
            </div>

            {/* Dates when it does not happen (a holiday, a special programme...). */}
            <div>
              <span className="mb-1 block text-sm font-medium text-slate-800">Skip these dates</span>
              <p className="mb-2 text-xs text-slate-500">Days when it does not happen. It disappears from the app on those dates only.</p>
              <div className="flex flex-wrap gap-2">
                <input type="date" value={pendingSkip} onChange={(e) => setPendingSkip(e.target.value)} className={`${inputCls} md:w-48`} aria-label="Date to skip" />
                <button type="button" onClick={addSkip} disabled={!pendingSkip} className={btnOutline}>Add date</button>
              </div>
              {skips.length > 0 ? (
                <div className="mt-3 flex flex-wrap gap-2">
                  {skips.map((d) => (
                    <span key={d} className="inline-flex items-center gap-2 rounded-full bg-amber-100 px-3 py-1 text-sm text-amber-900">
                      {prettyDate(d)}
                      <button type="button" onClick={() => setSkips((s) => s.filter((x) => x !== d))} className="text-amber-900/70 hover:text-amber-900" aria-label={`Remove ${d}`}>×</button>
                      <input type="hidden" name="skipDate" value={d} />
                    </span>
                  ))}
                </div>
              ) : null}
            </div>
          </>
        )}
      </Card>

      <Card className="space-y-4">
        <Field label="How can people attend?">
          <select name="format" value={format} onChange={(e) => setFormat(e.target.value as ProgramFormValues["format"])} className={inputCls}>
            <option value="in-person">In person</option>
            <option value="online">Online</option>
            <option value="hybrid">Hybrid (in person and online)</option>
          </select>
        </Field>
      </Card>

      {inPerson ? (
        <Card className="space-y-4">
          <h2 className="font-medium text-[#0B1F44]">Where</h2>
          <Field label="Saved location" hint="Choose a shared location to keep its details in sync across programs.">
            <select name="locationResource" value={locationResource} onChange={(e) => {
              const id = e.target.value;
              setLocationResource(id);
              const resource = resources.find((item) => item.id === id && item.kind === "location");
              setLocation(resource?.location ?? "");
              setAddress(resource?.address ?? "");
            }} className={inputCls}>
              <option value="">Enter this location manually</option>
              {resources.filter((item) => item.kind === "location").map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
            </select>
          </Field>
          <Field label="Place name" hint="For example Toronto (main church).">
            <input name="location" value={location} onChange={(e) => { setLocationResource(""); setLocation(e.target.value); }} className={inputCls} />
          </Field>
          <Field label="Street address" hint="Used for the “Get directions” button.">
            <input name="address" value={address} onChange={(e) => { setLocationResource(""); setAddress(e.target.value); }} className={inputCls} />
          </Field>
        </Card>
      ) : null}

      {online ? (
        <Card className="space-y-3">
          <h2 className="font-medium text-[#0B1F44]">Online</h2>
          <Field label="Saved link set" hint="Choose a shared set to keep streaming links in sync across programs.">
            <select name="linksResource" value={linksResource} onChange={(e) => {
              const id = e.target.value;
              setLinksResource(id);
              const resource = resources.find((item) => item.id === id && item.kind === "links");
              const nextLinks = resource?.links ?? {};
              setLinkValues(nextLinks);
              setChecked(Object.keys(nextLinks));
            }} className={inputCls}>
              <option value="">Enter links manually</option>
              {resources.filter((item) => item.kind === "links").map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
            </select>
          </Field>
          <p className="text-sm text-slate-600">Tick where it will be streamed. Leave a link empty until it is ready. For YouTube alerts and the in-app player, use that program’s specific livestream/video URL (not a channel link).</p>
          {PLATFORMS.map((p) => {
            const on = checked.includes(p.key);
            return (
              <div key={p.key} className="flex flex-wrap items-center gap-3">
                <label className="flex w-32 items-center gap-2 text-sm font-medium text-slate-800">
                  <input type="checkbox" name={`platform_${p.key}`} checked={on} onChange={(e) => { setLinksResource(""); setChecked((c) => (e.target.checked ? [...c, p.key] : c.filter((k) => k !== p.key))); }} />
                  {p.label}
                </label>
                <input name={`link_${p.key}`} value={linkValues[p.key] ?? ""} onChange={(e) => { setLinksResource(""); setLinkValues((prev) => ({ ...prev, [p.key]: e.target.value })); }} placeholder="https://…" disabled={!on} className={`${inputCls} flex-1 disabled:bg-slate-100`} />
              </div>
            );
          })}
        </Card>
      ) : null}

      {state?.error ? <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{state.error}</p> : null}
      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:gap-3">
        <button type="submit" disabled={pending || imageUploading} className={`${btnPrimary} w-full sm:w-auto`}>{pending ? "Saving…" : imageUploading ? "Uploading image…" : submitLabel}</button>
        <Link href={basePath} className={`${btnOutline} w-full sm:w-auto`}>Cancel</Link>
      </div>
    </form>
  );
}
