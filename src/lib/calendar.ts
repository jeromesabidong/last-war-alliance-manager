// Calendar days are YYYY-MM-DD and months YYYY-MM, so they have no timezone and sort as text.

export const isMonth = (value: unknown): value is string =>
  typeof value === "string" && /^20\d\d-(0[1-9]|1[0-2])$/.test(value);

/** True for days that exist, so not for 2026-02-30. */
export function isDay(value: unknown): value is string {
  if (typeof value !== "string" || !/^20\d\d-\d\d-\d\d$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
}

export function shiftDay(day: string, by: number) {
  const date = new Date(`${day}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + by);
  return date.toISOString().slice(0, 10);
}

/** 0 for Monday to 6 for Sunday, like `WEEKDAYS`. */
export const weekdayOf = (day: string) => (new Date(`${day}T00:00:00Z`).getUTCDay() + 6) % 7;

/** The first Monday and last Sunday of the full weeks that cover a month. */
export function monthWeeks(month: string) {
  const first = `${month}-01`;
  const last = shiftDay(`${shiftMonth(month, 1)}-01`, -1);
  return { from: shiftDay(first, -weekdayOf(first)), to: shiftDay(last, 6 - weekdayOf(last)) };
}

export function shiftMonth(month: string, by: number) {
  const date = new Date(`${month}-01T00:00:00Z`);
  date.setUTCMonth(date.getUTCMonth() + by);
  return date.toISOString().slice(0, 7);
}

/** Always in English like the rest of the interface, so server and browser render the same text. */
export function formatDay(day: string, options: Intl.DateTimeFormatOptions) {
  return new Intl.DateTimeFormat("en", { ...options, timeZone: "UTC" }).format(
    new Date(`${day}T00:00:00Z`),
  );
}

/** "tomorrow", "5 days ago", "in 3 weeks". Rounds to weeks, months or years as days get further away. */
export function formatRelativeDay(day: string, today: string) {
  const days = Math.round((Date.parse(day) - Date.parse(today)) / 86_400_000);
  const distance = Math.abs(days);
  const format = (value: number, unit: Intl.RelativeTimeFormatUnit) =>
    new Intl.RelativeTimeFormat("en", { numeric: unit === "day" ? "auto" : "always" }).format(
      Math.round(value),
      unit,
    );
  if (distance < 14) return format(days, "day");
  if (distance < 60) return format(days / 7, "week");
  if (distance < 365) return format(days / 30.44, "month");
  return format(days / 365.25, "year");
}

/** Midnight in the viewer's timezone, which is how the calendar component represents a day. */
export function toLocalDate(day: string) {
  const [year, month, date] = day.split("-").map(Number);
  return new Date(year, month - 1, date);
}

export function fromLocalDate(date: Date) {
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}
