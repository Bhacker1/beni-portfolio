/**
 * Rules-only fallback so the UI never breaks if Google Calendar env vars
 * aren't set yet. Same shape as the real getAvailability() output; just
 * never marks anything as busy.
 *
 * Kept in a separate file so the route handler can dynamically import it
 * and the main lib doesn't depend on it in the happy path.
 */

import { TIMEZONE, SLOT_MINUTES, type DayAvailability } from "./google-calendar";

const WINDOWS: Record<number, { startMinutes: number; endMinutes: number }> = {
  0: { startMinutes: 11 * 60, endMinutes: 18 * 60 },
  6: { startMinutes: 11 * 60, endMinutes: 18 * 60 },
  1: { startMinutes: 16 * 60 + 15, endMinutes: 20 * 60 },
  2: { startMinutes: 16 * 60 + 15, endMinutes: 20 * 60 },
  3: { startMinutes: 16 * 60 + 15, endMinutes: 20 * 60 },
  4: { startMinutes: 16 * 60 + 15, endMinutes: 20 * 60 },
  5: { startMinutes: 16 * 60 + 15, endMinutes: 20 * 60 },
};

function localDateToUTC(
  year: number,
  month: number,
  day: number,
  minutes: number,
): Date {
  const probe = new Date(Date.UTC(year, month - 1, day, 12, 0, 0));
  const fmt = new Intl.DateTimeFormat("en-US", {
    timeZone: TIMEZONE,
    timeZoneName: "shortOffset",
  });
  const parts = fmt.formatToParts(probe);
  const offsetPart = parts.find((p) => p.type === "timeZoneName")?.value ?? "GMT-5";
  const match = /GMT([+-]\d{1,2})(?::(\d{2}))?/.exec(offsetPart);
  const offsetHours = match ? parseInt(match[1], 10) : -5;
  const offsetMinutes = match && match[2] ? parseInt(match[2], 10) : 0;
  const totalOffsetMin =
    (offsetHours < 0 ? -1 : 1) *
    (Math.abs(offsetHours) * 60 + offsetMinutes);
  return new Date(
    Date.UTC(year, month - 1, day, 0, 0, 0) +
      (minutes - totalOffsetMin) * 60 * 1000,
  );
}

function formatLocalYMD(date: Date) {
  const fmt = new Intl.DateTimeFormat("en-US", {
    timeZone: TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    weekday: "short",
  });
  const parts = fmt.formatToParts(date);
  const y = parseInt(parts.find((p) => p.type === "year")!.value, 10);
  const m = parseInt(parts.find((p) => p.type === "month")!.value, 10);
  const d = parseInt(parts.find((p) => p.type === "day")!.value, 10);
  const wd = parts.find((p) => p.type === "weekday")!.value;
  const dow = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 }[
    wd as "Sun"
  ];
  return { y, m, d, dow };
}

export function fallbackAvailability(days = 14): DayAvailability[] {
  const now = new Date();
  const out: DayAvailability[] = [];
  for (let i = 0; i < days; i++) {
    const probe = new Date(now.getTime() + i * 24 * 60 * 60 * 1000);
    const { y, m, d, dow } = formatLocalYMD(probe);
    const window = WINDOWS[dow];
    const available: { start: string; end: string }[] = [];
    if (window) {
      for (
        let mins = window.startMinutes;
        mins + SLOT_MINUTES <= window.endMinutes;
        mins += SLOT_MINUTES
      ) {
        const start = localDateToUTC(y, m, d, mins);
        if (start.getTime() <= now.getTime() + 60 * 1000) continue;
        const end = new Date(start.getTime() + SLOT_MINUTES * 60 * 1000);
        available.push({ start: start.toISOString(), end: end.toISOString() });
      }
    }
    out.push({
      date: `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`,
      dow,
      total: window
        ? Math.floor((window.endMinutes - window.startMinutes) / SLOT_MINUTES)
        : 0,
      available,
    });
  }
  return out;
}
