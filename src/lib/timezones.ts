/**
 * The time zones a program's times can be given in. The empty value means "the church's own
 * time zone" (CHURCH_TIMEZONE). A program fixed to another zone keeps its local time all year, so
 * for people on daylight saving time (Toronto) it moves by an hour when their clocks change.
 */
export const TIME_ZONES = [
  { value: "", label: "Church time" },
  { value: "America/Toronto", label: "Toronto time" },
  { value: "Africa/Lagos", label: "Nigeria time (Lagos)" },
  { value: "Africa/Accra", label: "Ghana time (Accra)" },
  { value: "Europe/London", label: "UK time (London)" },
  { value: "America/New_York", label: "US Eastern time (New York)" },
];

export const INTERNATIONAL_TIME_ZONE = "Africa/Lagos";

export const TIME_ZONE_VALUES = TIME_ZONES.map((z) => z.value);
export const timeZoneLabel = (value?: string) => TIME_ZONES.find((z) => z.value === (value ?? ""))?.label ?? value ?? "Church time";
