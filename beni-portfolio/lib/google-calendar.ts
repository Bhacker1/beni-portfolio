/**
 * Google Calendar integration — OAuth refresh-token flow.
 *
 * Why refresh-token instead of service-account: service accounts can't create
 * Google Meet links on personal Gmail calendars. With a refresh token we act
 * as the calendar owner, so Meet links, attendee invites, and event creation
 * all work out of the box.
 *
 * Required env vars (see .env.example):
 *   GOOGLE_OAUTH_CLIENT_ID
 *   GOOGLE_OAUTH_CLIENT_SECRET
 *   GOOGLE_OAUTH_REFRESH_TOKEN
 *   GOOGLE_CALENDAR_ID         (typically your Gmail address, or "primary")
 *
 * One-time setup: run `npm run google:auth` (see scripts/google-auth.mjs) and
 * paste the printed refresh token into .env.local.
 */

import { google, type calendar_v3 } from "googleapis";
import { OAuth2Client } from "google-auth-library";

/* ─────────────────────────────────────────────
   Availability rules
   ───────────────────────────────────────────── */

export const TIMEZONE = "America/New_York";

// Each slot is 15 minutes long (1 discovery call duration).
export const SLOT_MINUTES = 15;

// Day-of-week windows in local time (24h).
// 0 = Sunday, 6 = Saturday.
const WINDOWS: Record<number, { startMinutes: number; endMinutes: number }> = {
  // Weekends — from 11:00 AM to 6:00 PM
  0: { startMinutes: 11 * 60, endMinutes: 18 * 60 },
  6: { startMinutes: 11 * 60, endMinutes: 18 * 60 },
  // Weekdays — from 4:15 PM to 8:00 PM
  1: { startMinutes: 16 * 60 + 15, endMinutes: 20 * 60 },
  2: { startMinutes: 16 * 60 + 15, endMinutes: 20 * 60 },
  3: { startMinutes: 16 * 60 + 15, endMinutes: 20 * 60 },
  4: { startMinutes: 16 * 60 + 15, endMinutes: 20 * 60 },
  5: { startMinutes: 16 * 60 + 15, endMinutes: 20 * 60 },
};

/* ─────────────────────────────────────────────
   Auth
   ───────────────────────────────────────────── */

let cachedClient: OAuth2Client | null = null;

function getOAuthClient(): OAuth2Client {
  if (cachedClient) return cachedClient;
  const clientId = process.env.GOOGLE_OAUTH_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_OAUTH_CLIENT_SECRET;
  const refreshToken = process.env.GOOGLE_OAUTH_REFRESH_TOKEN;
  if (!clientId || !clientSecret || !refreshToken) {
    throw new Error(
      "Google Calendar env vars missing. See .env.example and run `npm run google:auth`.",
    );
  }
  const client = new google.auth.OAuth2(clientId, clientSecret);
  client.setCredentials({ refresh_token: refreshToken });
  cachedClient = client;
  return client;
}

export function getCalendarClient(): calendar_v3.Calendar {
  return google.calendar({ version: "v3", auth: getOAuthClient() });
}

export function getCalendarId(): string {
  return process.env.GOOGLE_CALENDAR_ID || "primary";
}

/* ─────────────────────────────────────────────
   Slot generation + Free/Busy intersection
   ───────────────────────────────────────────── */

export type Slot = {
  /** Start time in ISO 8601 (UTC). */
  start: string;
  /** End time in ISO 8601 (UTC). */
  end: string;
};

export type DayAvailability = {
  /** YYYY-MM-DD in the working timezone. */
  date: string;
  /** Day of week, 0=Sun … 6=Sat. */
  dow: number;
  /** All slots theoretically available before subtracting busy times. */
  total: number;
  /** Slots actually available right now. */
  available: Slot[];
};

/**
 * Build an ISO timestamp for a given Y-M-D and minutes-from-midnight, anchored
 * in the working timezone. We construct the offset using Intl rather than
 * relying on the server's TZ, since Next.js builds run with various TZs.
 */
function localDateToUTC(
  year: number,
  month: number,
  day: number,
  minutes: number,
): Date {
  // Probe offset for this date by formatting noon in the target TZ.
  const probe = new Date(Date.UTC(year, month - 1, day, 12, 0, 0));
  const fmt = new Intl.DateTimeFormat("en-US", {
    timeZone: TIMEZONE,
    timeZoneName: "shortOffset",
  });
  const parts = fmt.formatToParts(probe);
  const offsetPart = parts.find((p) => p.type === "timeZoneName")?.value ?? "GMT-5";
  // Parse "GMT-5", "GMT-4:30", "GMT+1" etc.
  const match = /GMT([+-]\d{1,2})(?::(\d{2}))?/.exec(offsetPart);
  const offsetHours = match ? parseInt(match[1], 10) : -5;
  const offsetMinutes = match && match[2] ? parseInt(match[2], 10) : 0;
  const totalOffsetMin =
    (offsetHours < 0 ? -1 : 1) *
    (Math.abs(offsetHours) * 60 + offsetMinutes);
  // Local wall-clock time minus offset = UTC.
  return new Date(
    Date.UTC(year, month - 1, day, 0, 0, 0) +
      (minutes - totalOffsetMin) * 60 * 1000,
  );
}

function formatLocalYMD(date: Date): { y: number; m: number; d: number; dow: number } {
  // Format a Date in the working timezone to extract Y-M-D + dow.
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

/** Build all theoretically-available slots for a given local date. */
function buildSlotsForDate(y: number, m: number, d: number, dow: number): Slot[] {
  const window = WINDOWS[dow];
  if (!window) return [];
  const slots: Slot[] = [];
  for (
    let mins = window.startMinutes;
    mins + SLOT_MINUTES <= window.endMinutes;
    mins += SLOT_MINUTES
  ) {
    const start = localDateToUTC(y, m, d, mins);
    const end = new Date(start.getTime() + SLOT_MINUTES * 60 * 1000);
    slots.push({ start: start.toISOString(), end: end.toISOString() });
  }
  return slots;
}

/** Query Calendar Free/Busy for the given window. */
async function fetchBusy(
  startISO: string,
  endISO: string,
): Promise<Array<{ start: string; end: string }>> {
  const calendar = getCalendarClient();
  const res = await calendar.freebusy.query({
    requestBody: {
      timeMin: startISO,
      timeMax: endISO,
      timeZone: TIMEZONE,
      items: [{ id: getCalendarId() }],
    },
  });
  const calId = getCalendarId();
  const busy = res.data.calendars?.[calId]?.busy ?? [];
  return busy
    .filter((b): b is { start: string; end: string } =>
      Boolean(b.start && b.end),
    )
    .map((b) => ({ start: b.start, end: b.end }));
}

function overlaps(
  slot: Slot,
  busy: Array<{ start: string; end: string }>,
): boolean {
  const sStart = new Date(slot.start).getTime();
  const sEnd = new Date(slot.end).getTime();
  for (const b of busy) {
    const bStart = new Date(b.start).getTime();
    const bEnd = new Date(b.end).getTime();
    if (sStart < bEnd && sEnd > bStart) return true;
  }
  return false;
}

/**
 * Return availability for the next `days` days (including today, starting
 * from the next 15-minute boundary after `now`).
 */
export async function getAvailability(days = 14): Promise<DayAvailability[]> {
  const now = new Date();
  // Window: now → days from now (UTC).
  const windowEnd = new Date(now.getTime() + days * 24 * 60 * 60 * 1000);

  let busy: Array<{ start: string; end: string }>;
  try {
    busy = await fetchBusy(now.toISOString(), windowEnd.toISOString());
  } catch (err) {
    // Bubble up — the route handler decides whether to surface a fallback.
    throw err;
  }

  const out: DayAvailability[] = [];
  // Walk day-by-day in local TZ.
  for (let i = 0; i < days; i++) {
    const probe = new Date(now.getTime() + i * 24 * 60 * 60 * 1000);
    const { y, m, d, dow } = formatLocalYMD(probe);
    const all = buildSlotsForDate(y, m, d, dow);
    const future = all.filter((s) => new Date(s.start).getTime() > now.getTime() + 60 * 1000);
    const available = future.filter((s) => !overlaps(s, busy));
    out.push({
      date: `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`,
      dow,
      total: all.length,
      available,
    });
  }
  return out;
}

/* ─────────────────────────────────────────────
   Booking — create event with Meet link
   ───────────────────────────────────────────── */

export type BookingInput = {
  startISO: string;
  endISO: string;
  name: string;
  email: string;
  business?: string;
  notes?: string;
};

export type BookingResult = {
  eventId: string;
  htmlLink: string;
  meetLink?: string;
  start: string;
  end: string;
};

/**
 * Verify a slot is still on the availability list (race-condition guard) and
 * then create the event.
 */
export async function bookSlot(input: BookingInput): Promise<BookingResult> {
  // 1) Re-fetch availability and confirm the requested slot exists.
  const avail = await getAvailability(14);
  const match = avail
    .flatMap((d) => d.available)
    .find((s) => s.start === input.startISO && s.end === input.endISO);
  if (!match) {
    throw new Error("That time is no longer available — please pick another.");
  }

  // 2) Create event.
  const calendar = getCalendarClient();
  const requestId = `osits-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
  const summary = input.business
    ? `Discovery call — ${input.business} × OSITS`
    : `Discovery call — ${input.name} × OSITS`;
  const description = [
    `Lead: ${input.name} <${input.email}>`,
    input.business && `Business: ${input.business}`,
    input.notes && `Notes: ${input.notes}`,
    "",
    "Booked via oldsaybrookitsolutions.com",
  ]
    .filter(Boolean)
    .join("\n");

  const res = await calendar.events.insert({
    calendarId: getCalendarId(),
    sendUpdates: "all",
    conferenceDataVersion: 1,
    requestBody: {
      summary,
      description,
      start: { dateTime: input.startISO, timeZone: TIMEZONE },
      end: { dateTime: input.endISO, timeZone: TIMEZONE },
      attendees: [{ email: input.email, displayName: input.name }],
      conferenceData: {
        createRequest: {
          requestId,
          conferenceSolutionKey: { type: "hangoutsMeet" },
        },
      },
      reminders: {
        useDefault: false,
        overrides: [
          { method: "email", minutes: 60 },
          { method: "popup", minutes: 10 },
        ],
      },
    },
  });

  const event = res.data;
  const meetLink = event.conferenceData?.entryPoints?.find(
    (e) => e.entryPointType === "video",
  )?.uri;
  return {
    eventId: event.id ?? "",
    htmlLink: event.htmlLink ?? "",
    meetLink: meetLink ?? undefined,
    start: input.startISO,
    end: input.endISO,
  };
}
