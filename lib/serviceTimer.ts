import type { Currency } from "./job";

/* ---------------------------------------------------------------
   A standalone clock for any service on the marketplace.

   Nothing here touches the job flow in lib/job.ts or the billing in
   lib/billing.ts; this is its own small world so the component can be
   dropped on any page.
   --------------------------------------------------------------- */

export type Unit = "hour" | "minute" | "second";

export const UNIT_MS: Record<Unit, number> = {
  hour: 3_600_000,
  minute: 60_000,
  second: 1_000,
};

/** How the rate is quoted and how often it is charged are two different
 *  things, and they must never be confused: 500,000 an hour billed every
 *  minute is 8,333.33 a minute, not 500,000 a minute. The rate always
 *  travels with the period it was quoted in. */
export type Pricing = {
  /** the figure as quoted, e.g. 500000 */
  rate: number;
  /** the period that figure is per, e.g. "hour" */
  ratePer: Unit;
  /** how often it is charged, e.g. "minute" */
  billingUnit: Unit;
  currency: Currency;
};

/** The quoted rate expressed per second of work. */
export const ratePerSecond = ({ rate, ratePer }: Pricing) =>
  rate / (UNIT_MS[ratePer] / 1000);

/** What one billing unit costs. For 500,000 an hour billed by the minute
 *  this is 8,333.33 - the rate is converted, never relabelled. */
export const unitPrice = (p: Pricing) => ratePerSecond(p) * (UNIT_MS[p.billingUnit] / 1000);

/** Completed billing units. A unit is not charged until it completes, so
 *  1:45:37 billed by the minute is 105 units and the 37 seconds wait. */
export const billedUnits = (ms: number, unit: Unit) =>
  Math.floor(Math.max(0, ms) / UNIT_MS[unit]);

/** Earned so far: completed units at the price of one unit. Left
 *  unrounded; round once at the edge, where it is shown. */
export const earned = (ms: number, p: Pricing) =>
  billedUnits(ms, p.billingUnit) * unitPrice(p);

/* ---------------------------------------------------------------
   The clock itself. Time is kept as stretches of work, the way the
   rest of the project does it, so a pause is simply a gap.
   --------------------------------------------------------------- */

export type Stretch = { startedAt: number; endedAt: number };

export type ClockState = {
  stretches: Stretch[];
  /** set once the session is ended and saved */
  endedAt: number;
  /** Frozen when the clock first starts. The currency follows the
   *  language, but only until work begins: after that, switching
   *  language changes the words and leaves the money alone. Null while
   *  the clock has never run. */
  currency: Currency | null;
};

export const idleClock: ClockState = { stretches: [], endedAt: 0, currency: null };

export const workedMs = (c: ClockState, now: number) =>
  c.stretches.reduce((sum, s) => sum + Math.max(0, (s.endedAt || now) - s.startedAt), 0);

export const isRunning = (c: ClockState) =>
  !c.endedAt && c.stretches.some((s) => !s.endedAt);

export const hasStarted = (c: ClockState) => c.stretches.length > 0;

export const startedAt = (c: ClockState) => c.stretches[0]?.startedAt ?? 0;

/** `currency` is only taken on the very first start; a resume keeps
 *  whatever the session has been billing in all along. */
export const start = (c: ClockState, at: number, currency: Currency): ClockState =>
  isRunning(c)
    ? c
    : {
        ...c,
        stretches: [...c.stretches, { startedAt: at, endedAt: 0 }],
        currency: c.currency ?? currency,
      };

export const pause = (c: ClockState, at: number): ClockState => ({
  ...c,
  stretches: c.stretches.map((s) => (s.endedAt ? s : { ...s, endedAt: at })),
});

export const restart = (): ClockState => idleClock;

/** Demo helper: slide the whole clock back, so worked time grows by
 *  exactly `ms` and the stretches keep their order and their gaps. */
export const bump = (c: ClockState, ms: number): ClockState => ({
  ...c,
  stretches: c.stretches.map((s) => ({
    startedAt: s.startedAt - ms,
    endedAt: s.endedAt ? s.endedAt - ms : 0,
  })),
});

export const end = (c: ClockState, at: number): ClockState => ({
  ...pause(c, at),
  endedAt: at,
});

/* ---------------------------------------------------------------
   Saved sessions, for the history panel.
   --------------------------------------------------------------- */

/** Everything the history card shows is stored, rather than worked out
 *  again later: a session saved by an older build simply lacks a field,
 *  and the card shows a dash for it. */
export type SavedSession = {
  id: string;
  startedAt: number;
  endedAt: number;
  /** time actually worked */
  worked: number;
  /** time between starting and ending that was not worked */
  paused: number;
  units: number;
  earned: number;
  /** a new session is always unpaid */
  paid: boolean;
} & Pricing;

export const toSession = (c: ClockState, p: Pricing, at: number): SavedSession => {
  const worked = workedMs(c, at);
  const began = startedAt(c) || at;
  return {
    id: `${at}`,
    startedAt: began,
    endedAt: at,
    worked,
    paused: Math.max(0, at - began - worked),
    units: billedUnits(worked, p.billingUnit),
    earned: earned(worked, p),
    paid: false,
    ...p,
  };
};

/* ---------------------------------------------------------------
   Display
   --------------------------------------------------------------- */

const pad = (n: number) => String(Math.floor(n)).padStart(2, "0");

/** MM:SS, and H:MM:SS once an hour has passed.
 *
 *  Latin digits in both languages, as the design has them: a stopwatch
 *  face reads as a machine readout, the glyphs stay the same width as
 *  they tick, and it is the one place the design does not use Persian
 *  numerals. The money beside it still follows the language. */
export function readout(ms: number) {
  const total = Math.floor(Math.max(0, ms) / 1000);
  const hours = Math.floor(total / 3600);
  return hours
    ? `${hours}:${pad((total / 60) % 60)}:${pad(total % 60)}`
    : `${pad(total / 60)}:${pad(total % 60)}`;
}

const FA_DIGITS = "۰۱۲۳۴۵۶۷۸۹";

/** MM:SS in the language's own numerals, for the history rows. The dial
 *  keeps Latin digits; a table of figures reads better in the numerals
 *  the rest of its column uses. */
export const durationClock = (ms: number, lang: "fa" | "en") => {
  const text = readout(ms);
  return lang === "fa" ? text.replace(/\d/g, (d) => FA_DIGITS[Number(d)]) : text;
};

/** 0 to 1 across the current hour: one full turn of the ring.
 *
 *  The sixty ticks are MINUTES, not seconds. Fifteen minutes of work puts
 *  the hand a quarter of the way round, thirty minutes half way, and an
 *  hour closes the circle. Tying it to the minute instead made a
 *  fifteen-second job look like a quarter of an hour's work. */
export const dialProgress = (ms: number) => (Math.max(0, ms) % UNIT_MS.hour) / UNIT_MS.hour;

/** Minutes into the turn the hand is on, 0 to 59: what the dial is
 *  actually showing, as opposed to the total elapsed. */
export const dialMinutes = (ms: number) => Math.floor(Math.max(0, ms) / UNIT_MS.minute) % 60;
