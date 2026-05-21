import { NextResponse, type NextRequest } from "next/server";
import { bookSlot } from "../../../lib/google-calendar";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

type BookBody = {
  startISO?: string;
  endISO?: string;
  name?: string;
  email?: string;
  business?: string;
  notes?: string;
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validate(body: BookBody): string | null {
  if (!body.startISO || isNaN(Date.parse(body.startISO))) return "Missing or invalid start time.";
  if (!body.endISO || isNaN(Date.parse(body.endISO))) return "Missing or invalid end time.";
  if (!body.name || body.name.trim().length < 2) return "Please provide your name.";
  if (!body.email || !EMAIL_RE.test(body.email)) return "Please provide a valid email.";
  if (new Date(body.startISO).getTime() < Date.now())
    return "That time is in the past.";
  return null;
}

export async function POST(request: NextRequest) {
  let body: BookBody;
  try {
    body = (await request.json()) as BookBody;
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid request body." },
      { status: 400 },
    );
  }

  const validationError = validate(body);
  if (validationError) {
    return NextResponse.json(
      { ok: false, error: validationError },
      { status: 400 },
    );
  }

  try {
    const result = await bookSlot({
      startISO: body.startISO!,
      endISO: body.endISO!,
      name: body.name!.trim(),
      email: body.email!.trim().toLowerCase(),
      business: body.business?.trim() || undefined,
      notes: body.notes?.trim() || undefined,
    });
    return NextResponse.json(
      { ok: true, booking: result },
      { status: 200, headers: { "Cache-Control": "no-store" } },
    );
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to create booking.";
    const status = message.toLowerCase().includes("no longer available")
      ? 409
      : 500;
    return NextResponse.json({ ok: false, error: message }, { status });
  }
}
