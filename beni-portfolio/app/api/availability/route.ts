import { NextResponse } from "next/server";
import {
  getAvailability,
  SLOT_MINUTES,
  TIMEZONE,
} from "../../../lib/google-calendar";

// This route reads request-time data (calendar state) so prerender stops.
export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET() {
  try {
    const days = await getAvailability(14);
    return NextResponse.json(
      {
        ok: true,
        timezone: TIMEZONE,
        slotMinutes: SLOT_MINUTES,
        days,
        source: "google-calendar",
        fetchedAt: new Date().toISOString(),
      },
      {
        // Don't cache — calendar changes constantly.
        headers: { "Cache-Control": "private, no-store" },
      },
    );
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to load availability.";
    // Fall back to a "rules-only" synthetic response so the UI still works
    // when env vars aren't set yet (e.g. local dev before setup).
    const { fallbackAvailability } = await import(
      "../../../lib/google-calendar-fallback"
    );
    return NextResponse.json(
      {
        ok: false,
        timezone: TIMEZONE,
        slotMinutes: SLOT_MINUTES,
        days: fallbackAvailability(14),
        source: "fallback-rules-only",
        error: message,
        fetchedAt: new Date().toISOString(),
      },
      {
        status: 200,
        headers: { "Cache-Control": "private, no-store" },
      },
    );
  }
}
