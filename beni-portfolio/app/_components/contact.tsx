"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useSpring,
  useTransform,
} from "framer-motion";
import {
  Mail,
  Phone,
  MapPin,
  ArrowRight,
  Calendar,
  ShieldCheck,
  CalendarClock,
  Check,
  ChevronLeft,
  ChevronRight,
  Building2,
  Wallet,
  Timer,
  User,
  Video,
  Sparkles,
  ExternalLink,
  Loader2,
  CalendarDays,
  Send,
} from "lucide-react";
import { Magnetic } from "./motion-primitives";
import { StatusDot } from "./ui";

const EASE = [0.32, 0.72, 0, 1] as const;

/* ─────────────────────────────────────────────
   Types matching /api/availability response
   ───────────────────────────────────────────── */

type Slot = { start: string; end: string };
type DayAvailability = {
  date: string; // YYYY-MM-DD in working TZ
  dow: number; // 0=Sun … 6=Sat
  total: number;
  available: Slot[];
};
type AvailabilityResponse = {
  ok: boolean;
  timezone: string;
  slotMinutes: number;
  days: DayAvailability[];
  source: "google-calendar" | "fallback-rules-only";
  error?: string;
  fetchedAt: string;
};

/* ─────────────────────────────────────────────
   Top-level component
   ───────────────────────────────────────────── */

export function Contact() {
  const [tab, setTab] = useState<"book" | "details">("book");

  return (
    <section
      id="contact"
      className="relative scroll-mt-20 overflow-hidden py-8 sm:py-10"
    >
      <div aria-hidden className="absolute inset-0 -z-10 bg-grid mask-radial-fade opacity-50" />

      <div className="mx-auto max-w-7xl px-6">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.7, ease: EASE }}
          className="relative isolate overflow-hidden rounded-3xl border border-ink-200/80 bg-gradient-to-br from-ink-950 via-brand-950 to-brand-800 p-5 text-white shadow-[0_40px_120px_-30px_rgba(37,99,235,0.55)] sm:p-6 lg:p-7"
        >
          {/* Ambient mesh */}
          <div
            aria-hidden
            className="absolute inset-0 -z-10"
            style={{
              background:
                "radial-gradient(60% 50% at 20% -10%, rgba(255,255,255,0.18), transparent 50%), radial-gradient(60% 50% at 85% 120%, rgba(96,165,250,0.30), transparent 55%)",
            }}
          />
          {/* Top hairline */}
          <div
            aria-hidden
            className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-brand-400/70 to-transparent"
          />
          {/* Floating orbs */}
          <Orb className="left-[-6%] top-[14%] h-72 w-72" hue="indigo" />
          <Orb className="right-[-8%] bottom-[6%] h-80 w-80" hue="sky" />

          <div className="relative">
            <ContactHeader />

            <Tabs tab={tab} setTab={setTab} />

            <div className="mt-4">
              <AnimatePresence mode="wait" initial={false}>
                {tab === "book" ? (
                  <motion.div
                    key="book"
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.35, ease: EASE }}
                  >
                    <Scheduler />
                  </motion.div>
                ) : (
                  <motion.div
                    key="details"
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.35, ease: EASE }}
                  >
                    <LeadForm />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <DirectLineStrip />
          </div>
        </motion.div>
      </div>
    </section>
  );
}

/* ─────────────────────────────────────────────
   HEADER
   ───────────────────────────────────────────── */

function ContactHeader() {
  return (
    <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
      <div className="min-w-0">
        <div className="flex items-baseline gap-2.5 font-mono text-[10.5px] uppercase tracking-[0.22em] text-white/70">
          <span className="tabular-nums text-brand-300">08</span>
          <span aria-hidden className="h-px w-6 bg-white/25" />
          <span>Start a project</span>
        </div>

        <h2 className="mt-3 text-[clamp(1.75rem,3.4vw,2.75rem)] font-semibold leading-[1.02] tracking-[-0.026em] text-white">
          Let&apos;s build the site your business deserves.
        </h2>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-md bg-white/10 px-2 py-1 font-mono text-[10.5px] uppercase tracking-[0.18em] text-white/85 ring-1 ring-inset ring-white/15 backdrop-blur">
          <StatusDot />
          Booking Spring &apos;26
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-md bg-white/5 px-2 py-1 font-mono text-[10.5px] uppercase tracking-[0.18em] text-white/75 ring-1 ring-inset ring-white/10">
          <ShieldCheck className="h-3 w-3 text-brand-300" />
          LLC · Insured
        </span>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────
   TABS — animated slider
   ───────────────────────────────────────────── */

function Tabs({
  tab,
  setTab,
}: {
  tab: "book" | "details";
  setTab: (t: "book" | "details") => void;
}) {
  return (
    <div className="mt-4 inline-flex rounded-full bg-white/[0.06] p-1 ring-1 ring-inset ring-white/10 backdrop-blur">
      <TabButton active={tab === "book"} onClick={() => setTab("book")} icon={CalendarDays}>
        Book a discovery call
      </TabButton>
      <TabButton
        active={tab === "details"}
        onClick={() => setTab("details")}
        icon={Send}
      >
        Send project details
      </TabButton>
    </div>
  );
}

function TabButton({
  children,
  active,
  onClick,
  icon: Icon,
}: {
  children: ReactNode;
  active: boolean;
  onClick: () => void;
  icon: React.ElementType;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="relative inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-[12.5px] font-medium transition-colors"
      style={{ color: active ? "#0d1019" : "rgba(255,255,255,0.85)" }}
    >
      {active && (
        <motion.span
          layoutId="contact-tab-pill"
          className="absolute inset-0 rounded-full bg-white shadow-[0_8px_24px_-8px_rgba(255,255,255,0.45)]"
          transition={{ type: "spring", stiffness: 380, damping: 32 }}
        />
      )}
      <span className="relative inline-flex items-center gap-1.5">
        <Icon className="h-3.5 w-3.5" />
        {children}
      </span>
    </button>
  );
}

/* ─────────────────────────────────────────────
   ORB — ambient floating gradient blob
   ───────────────────────────────────────────── */

function Orb({ className, hue }: { className: string; hue: "indigo" | "sky" }) {
  const color =
    hue === "indigo"
      ? "rgba(99,102,241,0.32)"
      : "rgba(56,189,248,0.26)";
  return (
    <motion.div
      aria-hidden
      animate={{ y: [0, -16, 0], x: [0, 8, 0] }}
      transition={{
        duration: hue === "indigo" ? 14 : 18,
        repeat: Infinity,
        ease: "easeInOut",
      }}
      className={`pointer-events-none absolute rounded-full blur-3xl ${className}`}
      style={{ background: color }}
    />
  );
}

/* ─────────────────────────────────────────────
   SCHEDULER — live Google Calendar
   ───────────────────────────────────────────── */

function Scheduler() {
  const [data, setData] = useState<AvailabilityResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [dayIdx, setDayIdx] = useState(0);
  const [slotIdx, setSlotIdx] = useState<number | null>(null);
  const [page, setPage] = useState(0); // 0 = days 0-6, 1 = days 7-13
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmed, setConfirmed] = useState<null | {
    start: string;
    end: string;
    meetLink?: string;
    htmlLink: string;
  }>(null);

  // Fetch live availability on mount
  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const res = await fetch("/api/availability", { cache: "no-store" });
        const json = (await res.json()) as AvailabilityResponse;
        if (!mounted) return;
        setData(json);
        // Auto-select the first day that has availability
        const firstIdx = json.days.findIndex((d) => d.available.length > 0);
        if (firstIdx >= 0) {
          setDayIdx(firstIdx);
          setPage(firstIdx >= 7 ? 1 : 0);
          setSlotIdx(0);
        }
      } catch (err) {
        if (!mounted) return;
        setError(err instanceof Error ? err.message : "Failed to load calendar.");
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  // Derived — memoize the array reference so dependent hooks don't
  // re-run on every parent render.
  const days = useMemo(() => data?.days ?? [], [data]);
  const visibleDays = useMemo(() => days.slice(page * 7, page * 7 + 7), [days, page]);
  const selectedDay = days[dayIdx];
  const slots = selectedDay?.available ?? [];
  const selectedSlot = slotIdx !== null ? slots[slotIdx] : null;

  const totalSlots = useMemo(
    () => days.reduce((acc, d) => acc + d.available.length, 0),
    [days],
  );

  const handleBook = useCallback(async () => {
    if (!selectedSlot) return;
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/book", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          startISO: selectedSlot.start,
          endISO: selectedSlot.end,
          name,
          email,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        throw new Error(json.error ?? "Booking failed.");
      }
      setConfirmed({
        start: json.booking.start,
        end: json.booking.end,
        meetLink: json.booking.meetLink,
        htmlLink: json.booking.htmlLink,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Booking failed.");
    } finally {
      setSubmitting(false);
    }
  }, [selectedSlot, name, email]);

  if (confirmed) {
    return (
      <ConfirmedView
        booking={confirmed}
        onReset={() => {
          setConfirmed(null);
          setSlotIdx(0);
        }}
      />
    );
  }

  const canSubmit =
    !!selectedSlot &&
    name.trim().length > 1 &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  return (
    <SpotlightCard>
      <SchedulerHeader
        loading={loading}
        source={data?.source}
        totalSlots={totalSlots}
        timezone={data?.timezone ?? "America/New_York"}
      />

      {/* Day strip */}
      <div className="mt-3">
        <DayPicker
          days={days}
          visibleDays={visibleDays}
          page={page}
          setPage={setPage}
          dayIdx={dayIdx}
          setDayIdx={(i) => {
            setDayIdx(i);
            setSlotIdx(0);
          }}
          loading={loading}
        />
      </div>

      {/* Time grid */}
      <div className="mt-3">
        <TimeGrid
          slots={slots}
          slotIdx={slotIdx}
          setSlotIdx={setSlotIdx}
          selectedDay={selectedDay}
          loading={loading}
        />
      </div>

      {/* Inline form: selected + name + email + confirm */}
      <BookingFooter
        name={name}
        setName={setName}
        email={email}
        setEmail={setEmail}
        selectedSlot={selectedSlot}
        selectedDay={selectedDay}
        canSubmit={canSubmit}
        submitting={submitting}
        error={error}
        onSubmit={handleBook}
      />
    </SpotlightCard>
  );
}

/* ─────────────────────────────────────────────
   SpotlightCard — card with cursor-following spotlight
   ───────────────────────────────────────────── */

function SpotlightCard({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const smx = useSpring(mx, { stiffness: 240, damping: 28 });
  const smy = useSpring(my, { stiffness: 240, damping: 28 });
  const bg = useTransform(
    [smx, smy] as unknown as ReturnType<typeof useMotionValue<number>>[],
    (vals: number[]) => {
      const [x, y] = vals;
      return `radial-gradient(420px circle at ${x}px ${y}px, rgba(99,102,241,0.16), transparent 65%)`;
    },
  );
  return (
    <div
      ref={ref}
      onMouseMove={(e) => {
        const el = ref.current;
        if (!el) return;
        const r = el.getBoundingClientRect();
        mx.set(e.clientX - r.left);
        my.set(e.clientY - r.top);
      }}
      className="relative overflow-hidden rounded-2xl border border-white/10 bg-white/[0.04] p-4 backdrop-blur sm:p-5"
    >
      <motion.div
        aria-hidden
        style={{ background: bg }}
        className="pointer-events-none absolute inset-0 -z-0 opacity-100"
      />
      <div className="relative">{children}</div>
    </div>
  );
}

/* ─────────────────────────────────────────────
   Scheduler header strip (live status + counter)
   ───────────────────────────────────────────── */

function SchedulerHeader({
  loading,
  source,
  totalSlots,
  timezone,
}: {
  loading: boolean;
  source?: AvailabilityResponse["source"];
  totalSlots: number;
  timezone: string;
}) {
  const isLive = source === "google-calendar";
  return (
    <header className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-2.5">
        <motion.span
          className="grid h-7 w-7 place-items-center rounded-md bg-white/10 ring-1 ring-inset ring-white/15"
          animate={loading ? { rotate: 360 } : { rotate: 0 }}
          transition={loading ? { repeat: Infinity, duration: 1.8, ease: "linear" } : { duration: 0.3 }}
        >
          <CalendarClock className="h-3.5 w-3.5 text-brand-300" />
        </motion.span>
        <div className="leading-tight">
          <div className="text-[13.5px] font-semibold text-white">
            Book a 15-min discovery call
          </div>
          <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-brand-300">
            {timezone.replace("America/", "").replace("_", " ")} time · with Beni
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <div
          className={`inline-flex items-center gap-1.5 rounded-md px-2 py-1 font-mono text-[9.5px] uppercase tracking-[0.14em] ring-1 ring-inset transition-colors ${
            isLive
              ? "bg-emerald-500/10 text-emerald-300 ring-emerald-400/30"
              : "bg-white/5 text-white/55 ring-white/10"
          }`}
        >
          <span className="relative inline-flex h-1.5 w-1.5">
            <span
              className={`absolute inline-flex h-full w-full rounded-full ${
                isLive ? "bg-emerald-400" : "bg-white/40"
              }`}
              style={{ animation: isLive ? "var(--animate-pulse-dot)" : "none" }}
            />
            <span
              className={`relative inline-flex h-1.5 w-1.5 rounded-full ${
                isLive ? "bg-emerald-400" : "bg-white/40"
              }`}
            />
          </span>
          {loading ? "Checking…" : isLive ? "Live · Google Calendar" : "Rules-based"}
        </div>
        {!loading && (
          <SlotsBadge total={totalSlots} />
        )}
      </div>
    </header>
  );
}

function SlotsBadge({ total }: { total: number }) {
  // Animated count-up from 0 → total
  const [n, setN] = useState(0);
  useEffect(() => {
    const dur = 700;
    const start = performance.now();
    let raf = 0;
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / dur);
      const e = 1 - Math.pow(1 - t, 3);
      setN(Math.round(e * total));
      if (t < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [total]);

  return (
    <div className="inline-flex items-center gap-1.5 rounded-md bg-white/5 px-2 py-1 font-mono text-[9.5px] uppercase tracking-[0.14em] text-white/75 ring-1 ring-inset ring-white/10">
      <Sparkles className="h-3 w-3 text-brand-300" />
      <span className="tabular-nums">{n}</span> slots · 14 days
    </div>
  );
}

/* ─────────────────────────────────────────────
   Day strip — paginated 7-at-a-time
   ───────────────────────────────────────────── */

function DayPicker({
  days,
  visibleDays,
  page,
  setPage,
  dayIdx,
  setDayIdx,
  loading,
}: {
  days: DayAvailability[];
  visibleDays: DayAvailability[];
  page: number;
  setPage: (p: number) => void;
  dayIdx: number;
  setDayIdx: (i: number) => void;
  loading: boolean;
}) {
  const maxPage = Math.ceil(days.length / 7) - 1;

  return (
    <div>
      <div className="flex items-center justify-between">
        <Label>Pick a day</Label>
        <div className="flex items-center gap-1.5">
          <PagerButton
            onClick={() => setPage(Math.max(0, page - 1))}
            disabled={page <= 0 || loading}
            ariaLabel="Previous week"
          >
            <ChevronLeft className="h-3 w-3" />
          </PagerButton>
          <span className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-white/60">
            Week {page + 1} / {maxPage + 1 || 1}
          </span>
          <PagerButton
            onClick={() => setPage(Math.min(maxPage, page + 1))}
            disabled={page >= maxPage || loading}
            ariaLabel="Next week"
          >
            <ChevronRight className="h-3 w-3" />
          </PagerButton>
        </div>
      </div>

      <div className="mt-3 grid grid-cols-7 gap-1.5">
        {loading
          ? Array.from({ length: 7 }).map((_, i) => (
              <div
                key={i}
                className="h-[58px] animate-pulse rounded-md bg-white/[0.06]"
                style={{ animationDelay: `${i * 60}ms` }}
              />
            ))
          : visibleDays.map((d, i) => {
              const globalIdx = page * 7 + i;
              return (
                <DayCell
                  key={d.date}
                  day={d}
                  active={globalIdx === dayIdx}
                  onClick={() => setDayIdx(globalIdx)}
                />
              );
            })}
      </div>
    </div>
  );
}

function PagerButton({
  children,
  onClick,
  disabled,
  ariaLabel,
}: {
  children: ReactNode;
  onClick: () => void;
  disabled?: boolean;
  ariaLabel?: string;
}) {
  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.9 }}
      onClick={onClick}
      disabled={disabled}
      aria-label={ariaLabel}
      className="grid h-6 w-6 place-items-center rounded-md bg-white/5 text-white/80 ring-1 ring-inset ring-white/10 transition-colors hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-30"
    >
      {children}
    </motion.button>
  );
}

const WEEKDAY_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function DayCell({
  day,
  active,
  onClick,
}: {
  day: DayAvailability;
  active: boolean;
  onClick: () => void;
}) {
  const slotCount = day.available.length;
  const disabled = slotCount === 0;
  const dayNum = parseInt(day.date.slice(-2), 10);

  return (
    <motion.button
      type="button"
      disabled={disabled}
      onClick={onClick}
      whileHover={disabled ? undefined : { y: -2 }}
      whileTap={disabled ? undefined : { scale: 0.96 }}
      transition={{ type: "spring", stiffness: 420, damping: 26 }}
      className="group relative flex flex-col items-center rounded-md px-1 py-2 transition-colors disabled:cursor-not-allowed"
      style={{
        background: active ? "#ffffff" : disabled ? "transparent" : "transparent",
        color: active ? "#0d1019" : disabled ? "rgba(255,255,255,0.25)" : "#ffffff",
        boxShadow: active
          ? "0 10px 30px -10px rgba(255,255,255,0.5)"
          : "inset 0 0 0 1px rgba(255,255,255,0.10)",
      }}
    >
      {active && (
        <motion.span
          layoutId="day-active-glow"
          aria-hidden
          className="absolute inset-0 rounded-md"
          style={{
            background:
              "linear-gradient(135deg, rgba(255,255,255,0.06), rgba(255,255,255,0) 60%)",
          }}
          transition={{ type: "spring", stiffness: 380, damping: 30 }}
        />
      )}
      <span
        className="relative font-mono text-[9.5px] uppercase tracking-[0.14em]"
        style={{ opacity: active ? 0.6 : 0.7 }}
      >
        {WEEKDAY_SHORT[day.dow]}
      </span>
      <span className="relative mt-1 text-[15px] font-semibold leading-none tabular-nums">
        {dayNum}
      </span>
      {!disabled && (
        <span
          className="relative mt-1 inline-flex h-1 items-center gap-[2px]"
          aria-hidden
        >
          {Array.from({ length: Math.min(3, slotCount) }).map((_, i) => (
            <span
              key={i}
              className="h-1 w-1 rounded-full"
              style={{
                background: active
                  ? "rgba(13,16,25,0.55)"
                  : "rgba(96,165,250,0.95)",
              }}
            />
          ))}
        </span>
      )}
    </motion.button>
  );
}

/* ─────────────────────────────────────────────
   Time grid — slots for selected day
   ───────────────────────────────────────────── */

function TimeGrid({
  slots,
  slotIdx,
  setSlotIdx,
  selectedDay,
  loading,
}: {
  slots: Slot[];
  slotIdx: number | null;
  setSlotIdx: (i: number | null) => void;
  selectedDay?: DayAvailability;
  loading: boolean;
}) {
  return (
    <div className="mt-5">
      <div className="flex items-center justify-between">
        <Label>
          {selectedDay
            ? `Available times · ${monthDayLong(selectedDay.date)}`
            : "Available times"}
        </Label>
        {selectedDay && !loading && (
          <span className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-white/55 tabular-nums">
            {slots.length} open
          </span>
        )}
      </div>

      <div className="relative mt-3">
        {loading ? (
          <div className="grid grid-cols-3 gap-1.5 sm:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div
                key={i}
                className="h-9 animate-pulse rounded-md bg-white/[0.06]"
                style={{ animationDelay: `${i * 60}ms` }}
              />
            ))}
          </div>
        ) : slots.length === 0 ? (
          <EmptySlots />
        ) : (
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={selectedDay?.date ?? "none"}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.25, ease: EASE }}
              className="grid max-h-[112px] grid-cols-3 gap-1.5 overflow-y-auto pr-1 sm:grid-cols-4"
            >
              {slots.map((slot, i) => (
                <TimeSlot
                  key={slot.start}
                  slot={slot}
                  active={i === slotIdx}
                  delay={i * 0.02}
                  onClick={() => setSlotIdx(i)}
                />
              ))}
            </motion.div>
          </AnimatePresence>
        )}
      </div>
    </div>
  );
}

function TimeSlot({
  slot,
  active,
  delay,
  onClick,
}: {
  slot: Slot;
  active: boolean;
  delay: number;
  onClick: () => void;
}) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay, ease: EASE }}
      whileHover={{ y: -1 }}
      whileTap={{ scale: 0.97 }}
      className="relative rounded-md py-2 text-[12.5px] font-medium tabular-nums transition-colors"
      style={{
        background: active ? "#ffffff" : "transparent",
        color: active ? "#0d1019" : "#ffffff",
        boxShadow: active
          ? "0 8px 20px -10px rgba(255,255,255,0.4)"
          : "inset 0 0 0 1px rgba(255,255,255,0.10)",
      }}
    >
      {active && (
        <motion.span
          layoutId="slot-active-pill"
          aria-hidden
          className="absolute inset-0 rounded-md"
          transition={{ type: "spring", stiffness: 380, damping: 28 }}
          style={{
            background:
              "linear-gradient(135deg, rgba(255,255,255,1), rgba(245,247,250,1))",
          }}
        />
      )}
      <span className="relative">{formatTime(slot.start)}</span>
    </motion.button>
  );
}

function EmptySlots() {
  return (
    <div className="rounded-md border border-dashed border-white/15 bg-white/[0.02] px-4 py-6 text-center">
      <CalendarDays className="mx-auto h-4 w-4 text-white/40" />
      <p className="mt-2 text-[12.5px] text-white/65">
        No openings on this day — try the next one.
      </p>
    </div>
  );
}

/* ─────────────────────────────────────────────
   Sidebar — micro form + confirm button
   ───────────────────────────────────────────── */

function BookingFooter({
  name,
  setName,
  email,
  setEmail,
  selectedSlot,
  selectedDay,
  canSubmit,
  submitting,
  error,
  onSubmit,
}: {
  name: string;
  setName: (v: string) => void;
  email: string;
  setEmail: (v: string) => void;
  selectedSlot: Slot | null;
  selectedDay?: DayAvailability;
  canSubmit: boolean;
  submitting: boolean;
  error: string | null;
  onSubmit: () => void;
}) {
  return (
    <div className="mt-3 space-y-1.5 border-t border-white/10 pt-3">
      {/* Selected pill + Meet badge */}
      <div className="flex flex-wrap items-center gap-2">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={selectedSlot?.start ?? "none"}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.25, ease: EASE }}
            className="inline-flex items-center gap-2 rounded-md bg-white/[0.06] px-2.5 py-1.5 ring-1 ring-inset ring-white/10"
          >
            {selectedSlot && selectedDay ? (
              <>
                <Calendar className="h-3 w-3 text-brand-300" />
                <span className="text-[12px] font-medium text-white">
                  {monthDayLong(selectedDay.date)}
                </span>
                <span aria-hidden className="h-3 w-px bg-white/15" />
                <span className="font-mono text-[11px] tabular-nums text-brand-300">
                  {formatTime(selectedSlot.start)} ET
                </span>
              </>
            ) : (
              <span className="text-[12px] text-white/55">
                Pick a day and time above
              </span>
            )}
          </motion.div>
        </AnimatePresence>
        <span className="inline-flex items-center gap-1 font-mono text-[9.5px] uppercase tracking-[0.16em] text-white/55">
          <Video className="h-3 w-3" />
          Google Meet included
        </span>
      </div>

      {/* Inline form row */}
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)_auto]">
        <CompactInput
          value={name}
          onChange={setName}
          placeholder="Your name"
          autoComplete="name"
          aria-label="Your name"
        />
        <CompactInput
          value={email}
          onChange={setEmail}
          placeholder="you@business.com"
          type="email"
          autoComplete="email"
          aria-label="Email"
        />
        <Magnetic strength={0.18}>
          <motion.button
            type="button"
            onClick={onSubmit}
            disabled={!canSubmit || submitting}
            whileHover={canSubmit && !submitting ? { y: -1 } : undefined}
            whileTap={canSubmit && !submitting ? { scale: 0.98 } : undefined}
            transition={{ duration: 0.15, ease: EASE }}
            className="inline-flex h-9 items-center justify-center gap-1.5 rounded-md bg-white px-4 text-[13px] font-medium text-ink-950 shadow-[0_10px_28px_-10px_rgba(255,255,255,0.55)] transition-opacity disabled:opacity-50"
          >
            {submitting ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                Booking…
              </>
            ) : (
              <>
                Confirm
                <ArrowRight className="h-3.5 w-3.5" />
              </>
            )}
          </motion.button>
        </Magnetic>
      </div>

      {error && (
        <motion.div
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-md bg-rose-500/10 px-3 py-1.5 text-[11.5px] text-rose-200 ring-1 ring-inset ring-rose-400/30"
        >
          {error}
        </motion.div>
      )}
    </div>
  );
}

function CompactInput({
  value,
  onChange,
  placeholder,
  type = "text",
  autoComplete,
  "aria-label": ariaLabel,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  type?: string;
  autoComplete?: string;
  "aria-label"?: string;
}) {
  const [focused, setFocused] = useState(false);
  return (
    <div className="relative">
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        placeholder={placeholder}
        autoComplete={autoComplete}
        aria-label={ariaLabel}
        className="block h-9 w-full rounded-md bg-white/5 px-3 text-[13px] text-white placeholder-white/35 outline-none ring-1 ring-inset ring-white/10 transition-all focus:bg-white/10 focus:ring-brand-400/60"
      />
      <motion.span
        aria-hidden
        className="pointer-events-none absolute inset-x-3 -bottom-px h-px origin-left bg-gradient-to-r from-brand-400 via-indigo-300 to-brand-400"
        initial={false}
        animate={{ scaleX: focused ? 1 : 0, opacity: focused ? 1 : 0 }}
        transition={{ duration: 0.3, ease: EASE }}
      />
    </div>
  );
}


/* ─────────────────────────────────────────────
   ConfirmedView — success state after booking
   ───────────────────────────────────────────── */

function ConfirmedView({
  booking,
  onReset,
}: {
  booking: { start: string; end: string; meetLink?: string; htmlLink: string };
  onReset: () => void;
}) {
  return (
    <SpotlightCard>
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: EASE }}
        className="relative flex flex-col items-center gap-5 py-6 text-center sm:py-8"
      >
        <ConfettiBurst />
        <motion.span
          initial={{ scale: 0.3, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 360, damping: 22, delay: 0.05 }}
          className="grid h-14 w-14 place-items-center rounded-full bg-emerald-500 text-white shadow-[0_18px_40px_-10px_rgba(16,185,129,0.7)]"
        >
          <Check className="h-7 w-7" strokeWidth={3} />
        </motion.span>

        <div className="max-w-md">
          <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-emerald-300">
            Confirmed · Calendar invite on the way
          </div>
          <div className="mt-2 text-[22px] font-semibold leading-tight text-white sm:text-[26px]">
            {formatFullDate(booking.start)} · {formatTime(booking.start)} ET
          </div>
          <p className="mt-2 text-[13.5px] leading-[1.6] text-white/75">
            A Google Meet invite is in your inbox. Reply to it any time — Beni
            will see it.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2">
          {booking.meetLink && (
            <a
              href={booking.meetLink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-[13px] font-medium text-ink-950 transition-transform hover:-translate-y-px"
            >
              <Video className="h-3.5 w-3.5" />
              Open Google Meet
              <ExternalLink className="h-3 w-3" />
            </a>
          )}
          <a
            href={booking.htmlLink}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-[13px] font-medium text-white/85 ring-1 ring-inset ring-white/15 transition-colors hover:bg-white/5"
          >
            View on calendar
            <ExternalLink className="h-3 w-3" />
          </a>
        </div>

        <button
          type="button"
          onClick={onReset}
          className="text-[12px] font-medium text-white/55 underline-offset-4 transition-colors hover:text-white hover:underline"
        >
          Book a different time
        </button>
      </motion.div>
    </SpotlightCard>
  );
}

// Pre-computed jitter so confetti looks "scattered" without violating
// the render-purity rule (Math.random() inside a render function).
const CONFETTI_JITTER: ReadonlyArray<{ dist: number; delay: number }> = [
  { dist: 152, delay: 0.07 },
  { dist: 121, delay: 0.02 },
  { dist: 168, delay: 0.09 },
  { dist: 95, delay: 0.04 },
  { dist: 140, delay: 0.0 },
  { dist: 175, delay: 0.08 },
  { dist: 108, delay: 0.06 },
  { dist: 132, delay: 0.03 },
  { dist: 162, delay: 0.05 },
  { dist: 115, delay: 0.09 },
  { dist: 148, delay: 0.01 },
  { dist: 128, delay: 0.07 },
  { dist: 156, delay: 0.04 },
  { dist: 102, delay: 0.08 },
];

function ConfettiBurst() {
  const dots = useMemo(
    () =>
      CONFETTI_JITTER.map((j, i) => ({
        angle: (i / CONFETTI_JITTER.length) * Math.PI * 2,
        dist: j.dist,
        delay: j.delay,
        hue: ["#60a5fa", "#a78bfa", "#34d399", "#fbbf24"][i % 4],
      })),
    [],
  );
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0">
      {dots.map((d, i) => (
        <motion.span
          key={i}
          className="absolute left-1/2 top-1/3 block h-1.5 w-1.5 rounded-full"
          style={{ background: d.hue }}
          initial={{ opacity: 0, x: 0, y: 0, scale: 0.5 }}
          animate={{
            opacity: [0, 1, 0],
            x: Math.cos(d.angle) * d.dist,
            y: Math.sin(d.angle) * d.dist,
            scale: [0.5, 1, 0.8],
          }}
          transition={{ duration: 1.1, delay: d.delay, ease: "easeOut" }}
        />
      ))}
    </div>
  );
}

/* ─────────────────────────────────────────────
   LEAD FORM — 4-step (kept similar, polished)
   ───────────────────────────────────────────── */

const INDUSTRIES = [
  "Restaurant / hospitality",
  "Marine / charter / marina",
  "Legal / professional services",
  "Trades / contractor",
  "Retail / e-commerce",
  "Something else",
];

const BUDGETS = [
  "$1.5k – $3k",
  "$3k – $10k",
  "$10k – $25k",
  "$25k+",
  "Not sure yet",
];

const TIMELINES = ["ASAP", "1–3 months", "3–6 months", "Just exploring"];

function LeadForm() {
  const [step, setStep] = useState<0 | 1 | 2 | 3 | 4>(0);
  const [data, setData] = useState({
    business: "",
    industry: "",
    budget: "",
    timeline: "",
    name: "",
    email: "",
  });

  const canAdvance = (() => {
    if (step === 0) return data.business.trim().length > 1 && data.industry;
    if (step === 1) return !!data.budget;
    if (step === 2) return !!data.timeline;
    if (step === 3) return data.name.trim().length > 1 && /.+@.+\..+/.test(data.email);
    return false;
  })();

  return (
    <SpotlightCard>
      <header className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="grid h-7 w-7 place-items-center rounded-md bg-white/10 ring-1 ring-inset ring-white/15">
            <Mail className="h-3.5 w-3.5 text-brand-300" />
          </span>
          <div className="leading-tight">
            <div className="text-[13.5px] font-semibold text-white">
              Send project details
            </div>
            <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-brand-300">
              {step < 4 ? `Step ${step + 1} of 4 · ~60 sec` : "Sent"}
            </div>
          </div>
        </div>
        <ProgressDots step={step} />
      </header>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,320px)]">
        <div className="min-w-0">
          <AnimatePresence mode="wait" initial={false}>
            {step === 0 && (
              <StepShell key="0">
                <FieldLabel icon={Building2}>Your business</FieldLabel>
                <input
                  className="mt-2 w-full rounded-md bg-white/5 px-3.5 py-2.5 text-[14px] text-white placeholder-white/35 outline-none ring-1 ring-inset ring-white/10 transition-all focus:bg-white/10 focus:ring-brand-400/60"
                  placeholder="Saybrook Fish House"
                  value={data.business}
                  onChange={(e) => setData({ ...data, business: e.target.value })}
                />
                <FieldLabel className="mt-5">What kind of business?</FieldLabel>
                <div className="mt-2 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                  {INDUSTRIES.map((opt, i) => (
                    <Chip
                      key={opt}
                      selected={data.industry === opt}
                      delay={i * 0.03}
                      onClick={() => setData({ ...data, industry: opt })}
                    >
                      {opt}
                    </Chip>
                  ))}
                </div>
              </StepShell>
            )}

            {step === 1 && (
              <StepShell key="1">
                <FieldLabel icon={Wallet}>Rough budget</FieldLabel>
                <p className="mt-1 text-[11.5px] text-white/55">
                  For scoping. We&apos;ll send back a fixed-fee proposal.
                </p>
                <div className="mt-3 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                  {BUDGETS.map((b, i) => (
                    <Chip
                      key={b}
                      selected={data.budget === b}
                      delay={i * 0.03}
                      onClick={() => setData({ ...data, budget: b })}
                    >
                      {b}
                    </Chip>
                  ))}
                </div>
              </StepShell>
            )}

            {step === 2 && (
              <StepShell key="2">
                <FieldLabel icon={Timer}>Timeline</FieldLabel>
                <p className="mt-1 text-[11.5px] text-white/55">
                  When you&apos;d like to launch.
                </p>
                <div className="mt-3 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                  {TIMELINES.map((t, i) => (
                    <Chip
                      key={t}
                      selected={data.timeline === t}
                      delay={i * 0.03}
                      onClick={() => setData({ ...data, timeline: t })}
                    >
                      {t}
                    </Chip>
                  ))}
                </div>
              </StepShell>
            )}

            {step === 3 && (
              <StepShell key="3">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <FieldLabel icon={User}>Your name</FieldLabel>
                    <input
                      className="mt-2 w-full rounded-md bg-white/5 px-3.5 py-2.5 text-[14px] text-white placeholder-white/35 outline-none ring-1 ring-inset ring-white/10 transition-all focus:bg-white/10 focus:ring-brand-400/60"
                      placeholder="Beni Misenti"
                      value={data.name}
                      onChange={(e) => setData({ ...data, name: e.target.value })}
                    />
                  </div>
                  <div>
                    <FieldLabel icon={Mail}>Email</FieldLabel>
                    <input
                      type="email"
                      className="mt-2 w-full rounded-md bg-white/5 px-3.5 py-2.5 text-[14px] text-white placeholder-white/35 outline-none ring-1 ring-inset ring-white/10 transition-all focus:bg-white/10 focus:ring-brand-400/60"
                      placeholder="you@yourbusiness.com"
                      value={data.email}
                      onChange={(e) => setData({ ...data, email: e.target.value })}
                    />
                  </div>
                </div>
              </StepShell>
            )}

            {step === 4 && <SentView key="sent" data={data} />}
          </AnimatePresence>
        </div>

        {/* Right rail — running summary */}
        <SummaryRail data={data} step={step} />
      </div>

      {step < 4 && (
        <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-5">
          <button
            type="button"
            onClick={() => setStep((s) => (s > 0 ? ((s - 1) as 0 | 1 | 2 | 3) : 0))}
            disabled={step === 0}
            className="inline-flex items-center gap-1 text-[12.5px] text-white/65 transition-colors hover:text-white disabled:opacity-40"
          >
            <ChevronLeft className="h-3 w-3" />
            Back
          </button>
          <Magnetic strength={0.18}>
            <motion.button
              type="button"
              onClick={() => canAdvance && setStep((s) => ((s + 1) as 0 | 1 | 2 | 3 | 4))}
              whileHover={canAdvance ? { y: -1 } : undefined}
              whileTap={canAdvance ? { scale: 0.99 } : undefined}
              transition={{ duration: 0.15, ease: EASE }}
              disabled={!canAdvance}
              className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-[13px] font-medium text-ink-950 shadow-[0_10px_28px_-10px_rgba(255,255,255,0.55)] transition-opacity disabled:opacity-40"
            >
              {step === 3 ? "Send to Beni" : "Continue"}
              <ArrowRight className="h-3.5 w-3.5" />
            </motion.button>
          </Magnetic>
        </div>
      )}
    </SpotlightCard>
  );
}

function SummaryRail({
  data,
  step,
}: {
  data: { business: string; industry: string; budget: string; timeline: string; name: string; email: string };
  step: number;
}) {
  const rows: Array<{ label: string; value: string; on: number }> = [
    { label: "Business", value: data.business, on: 0 },
    { label: "Industry", value: data.industry, on: 0 },
    { label: "Budget", value: data.budget, on: 1 },
    { label: "Timeline", value: data.timeline, on: 2 },
    { label: "Name", value: data.name, on: 3 },
    { label: "Email", value: data.email, on: 3 },
  ];
  return (
    <div className="hidden rounded-xl border border-white/10 bg-white/[0.03] p-5 lg:block">
      <Label>What we&apos;ll see</Label>
      <ul className="mt-4 space-y-3">
        {rows.map((r) => {
          const filled = r.value.trim().length > 0;
          const reached = step >= r.on;
          return (
            <li
              key={r.label}
              className="flex items-start justify-between gap-3 text-[12.5px]"
              style={{ opacity: reached ? 1 : 0.45 }}
            >
              <span className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-white/55">
                {r.label}
              </span>
              <span
                className="min-w-0 flex-1 truncate text-right"
                style={{ color: filled ? "#ffffff" : "rgba(255,255,255,0.45)" }}
              >
                {filled ? r.value : "—"}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function StepShell({ children }: { children: ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, x: 12 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -12 }}
      transition={{ duration: 0.32, ease: EASE }}
    >
      {children}
    </motion.div>
  );
}

function SentView({
  data,
}: {
  data: { business: string; industry: string; budget: string; timeline: string; name: string; email: string };
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: EASE }}
      className="relative"
    >
      <ConfettiBurst />
      <div className="rounded-xl border border-emerald-400/30 bg-emerald-500/10 p-5">
        <motion.span
          initial={{ scale: 0.4, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 360, damping: 22 }}
          className="inline-grid h-10 w-10 place-items-center rounded-full bg-emerald-500 text-white shadow-[0_8px_24px_-6px_rgba(16,185,129,0.6)]"
        >
          <Check className="h-5 w-5" strokeWidth={3} />
        </motion.span>
        <div className="mt-4 text-[15px] font-medium text-white">
          Thanks {data.name?.split(" ")[0] || "—"}, message received.
        </div>
        <p className="mt-1 text-[13px] leading-[1.55] text-white/80">
          Beni will reply personally to{" "}
          <span className="font-medium text-white">{data.email}</span> within 24
          hours, usually the same day.
        </p>
      </div>
    </motion.div>
  );
}

function Chip({
  children,
  selected,
  onClick,
  delay = 0,
}: {
  children: ReactNode;
  selected?: boolean;
  onClick?: () => void;
  delay?: number;
}) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay, ease: EASE }}
      whileHover={{ y: -1 }}
      whileTap={{ scale: 0.98 }}
      className="group inline-flex items-center justify-between gap-2 rounded-md px-3 py-2 text-left text-[13px] transition-colors"
      style={{
        background: selected ? "#ffffff" : "transparent",
        color: selected ? "#0d1019" : "#ffffff",
        boxShadow: selected
          ? "0 8px 20px -10px rgba(255,255,255,0.45)"
          : "inset 0 0 0 1px rgba(255,255,255,0.10)",
      }}
    >
      <span>{children}</span>
      <AnimatePresence>
        {selected && (
          <motion.span
            initial={{ scale: 0, rotate: -90 }}
            animate={{ scale: 1, rotate: 0 }}
            exit={{ scale: 0, rotate: 90 }}
            transition={{ type: "spring", stiffness: 420, damping: 18 }}
          >
            <Check className="h-3 w-3" strokeWidth={3} />
          </motion.span>
        )}
      </AnimatePresence>
    </motion.button>
  );
}

function FieldLabel({
  children,
  className = "",
  icon: Icon,
}: {
  children: ReactNode;
  className?: string;
  icon?: React.ElementType;
}) {
  return (
    <div
      className={`inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-brand-300 ${className}`}
    >
      {Icon && <Icon className="h-3 w-3" />}
      {children}
    </div>
  );
}

function Label({ children }: { children: ReactNode }) {
  return (
    <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-brand-300">
      {children}
    </span>
  );
}

function ProgressDots({ step }: { step: number }) {
  return (
    <div className="flex items-center gap-1">
      {[0, 1, 2, 3].map((i) => (
        <motion.span
          key={i}
          className="h-1.5 rounded-full"
          animate={{
            width: step === i ? 18 : 6,
            backgroundColor:
              step > i ? "#ffffff" : step === i ? "#d4d8e0" : "rgba(255,255,255,0.18)",
          }}
          transition={{ type: "spring", stiffness: 360, damping: 24 }}
        />
      ))}
    </div>
  );
}

/* ─────────────────────────────────────────────
   FOOTER — direct line strip
   ───────────────────────────────────────────── */

function DirectLineStrip() {
  return (
    <div className="mt-4 flex flex-wrap items-center justify-between gap-x-5 gap-y-2 border-t border-white/10 pt-3 text-[11.5px] text-white/70">
      <span className="inline-flex items-center gap-1.5 font-mono uppercase tracking-[0.14em] text-white/55">
        <span className="relative inline-flex h-1.5 w-1.5">
          <span
            className="absolute inline-flex h-full w-full rounded-full bg-emerald-500 opacity-60"
            style={{ animation: "var(--animate-pulse-dot)" }}
          />
          <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-500" />
        </span>
        Prefer email?
      </span>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
        <a
          href="mailto:beni@oldsaybrookitsolutions.com"
          className="inline-flex items-center gap-1.5 text-white transition-colors hover:text-brand-300"
        >
          <Mail className="h-3 w-3" />
          beni@oldsaybrookitsolutions.com
        </a>
        <span aria-hidden className="h-3 w-px bg-white/15" />
        <a
          href="tel:+18605108692"
          className="inline-flex items-center gap-1.5 text-white transition-colors hover:text-brand-300"
        >
          <Phone className="h-3 w-3" />
          (860) 510-8692
        </a>
        <span aria-hidden className="h-3 w-px bg-white/15" />
        <span className="inline-flex items-center gap-1.5 text-white/65">
          <MapPin className="h-3 w-3" />
          Old Saybrook, CT
        </span>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────
   Utilities
   ───────────────────────────────────────────── */

function formatTime(iso: string): string {
  const d = new Date(iso);
  return d
    .toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
      timeZone: "America/New_York",
    })
    .replace(" AM", " am")
    .replace(" PM", " pm");
}

function monthDayLong(ymd: string): string {
  // ymd is YYYY-MM-DD in working TZ.
  const [y, m, d] = ymd.split("-").map((s) => parseInt(s, 10));
  const date = new Date(Date.UTC(y, m - 1, d, 12, 0, 0));
  return date.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    timeZone: "America/New_York",
  });
}

function formatFullDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    timeZone: "America/New_York",
  });
}
