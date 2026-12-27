import { costOf } from "./billing.ts";
import type { Lang } from "./i18n.ts";

/** One stretch of work. endedAt null means it is still open; the gaps
 *  between segments are the pauses. Nothing here stores a duration. */
export type Segment = { startedAt: number; endedAt: number | null };

export type Session = {
  id: string;
  segments: Segment[];
  startedAt: number;
  endedAt: number;
  /** frozen when the session ends, so history never shifts under a rate change */
  rate: number;
  cost: number;
  paid: boolean;
};

export type Invoice = {
  id: string;
  createdAt: number;
  /** null while unpaid work remains; set when the last session is paid */
  closedAt: number | null;
  /** never empty: an invoice is born with its first session */
  sessions: Session[];
  demo?: boolean;
};

export type TimerState = {
  rate: number;
  current: Session | null;
  invoices: Invoice[];
  nextInvoiceNo: number;
  lang: Lang;
};

export const initialState: TimerState = {
  rate: 500_000,
  current: null,
  invoices: [],
  nextInvoiceNo: 1024,
  lang: "fa",
};

const span = (from: number, to: number) => Math.max(0, to - from);

// ---------- derived ----------

export const activeMs = (s: Session, now: number) =>
  s.segments.reduce((sum, seg) => sum + span(seg.startedAt, seg.endedAt ?? now), 0);

export const pausedMs = (s: Session, now: number) =>
  span(s.startedAt, s.endedAt || now) - activeMs(s, now);

export const isRunning = (s: Session | null) =>
  !!s && s.segments.some((seg) => seg.endedAt === null);

export const openInvoice = (st: TimerState) =>
  st.invoices.find((inv) => inv.closedAt === null) ?? null;

/** What the history modal shows: the open invoice, else the newest closed
 *  one, else nothing at all. */
export const shownInvoice = (st: TimerState) => {
  const open = openInvoice(st);
  if (open) return open;
  let newest: Invoice | null = null;
  for (const inv of st.invoices) {
    if (!newest || (inv.closedAt ?? 0) >= (newest.closedAt ?? 0)) newest = inv;
  }
  return newest;
};

// ---------- transitions ----------

const newId = () => globalThis.crypto.randomUUID();

export const start = (st: TimerState, at: number): TimerState =>
  st.current
    ? st
    : {
        ...st,
        current: {
          id: newId(),
          segments: [{ startedAt: at, endedAt: null }],
          startedAt: at,
          endedAt: 0,
          rate: st.rate,
          cost: 0,
          paid: false,
        },
      };

export const pause = (st: TimerState, at: number): TimerState =>
  !isRunning(st.current)
    ? st
    : {
        ...st,
        current: {
          ...st.current!,
          segments: st.current!.segments.map((seg) =>
            seg.endedAt === null ? { ...seg, endedAt: at } : seg
          ),
        },
      };

export const resume = (st: TimerState, at: number): TimerState =>
  !st.current || isRunning(st.current)
    ? st
    : {
        ...st,
        current: {
          ...st.current,
          segments: [...st.current.segments, { startedAt: at, endedAt: null }],
        },
      };

/** Close the live session and file it on the open invoice, minting one if
 *  there is none. An invoice is only ever created around a real session. */
export const end = (st: TimerState, at: number): TimerState => {
  if (!st.current) return st;

  const paused = pause(st, at).current!;
  const session: Session = {
    ...paused,
    endedAt: at,
    rate: st.rate,
    cost: costOf(activeMs(paused, at), st.rate),
  };

  const open = openInvoice(st);
  const invoices = open
    ? st.invoices.map((inv) =>
        inv === open ? { ...inv, sessions: [...inv.sessions, session] } : inv
      )
    : [
        ...st.invoices,
        {
          id: `HW-${st.nextInvoiceNo}`,
          createdAt: at,
          closedAt: null,
          sessions: [session],
        },
      ];

  return {
    ...st,
    current: null,
    invoices,
    nextInvoiceNo: open ? st.nextInvoiceNo : st.nextInvoiceNo + 1,
  };
};

/** Throw away the live session only. Saved sessions are never touched. */
export const restart = (st: TimerState): TimerState =>
  st.current ? { ...st, current: null } : st;

/** One-way, and it closes the invoice once nothing unpaid is left. */
export const markPaid = (st: TimerState, sessionId: string, at: number): TimerState => {
  const invoice = st.invoices.find((inv) =>
    inv.sessions.some((s) => s.id === sessionId && !s.paid)
  );
  if (!invoice) return st;

  const sessions = invoice.sessions.map((s) =>
    s.id === sessionId ? { ...s, paid: true } : s
  );
  const settled = sessions.every((s) => s.paid);

  return {
    ...st,
    invoices: st.invoices.map((inv) =>
      inv === invoice
        ? { ...inv, sessions, closedAt: settled ? at : inv.closedAt }
        : inv
    ),
  };
};

export const setRate = (st: TimerState, rate: number): TimerState => ({ ...st, rate });

export const setLang = (st: TimerState, lang: Lang): TimerState => ({ ...st, lang });

// ---------- persistence ----------

/** Never throws. Anything unrecognisable — junk, a half-written value, or a
 *  job saved by the old build — falls back to a clean idle state. */
export const parseState = (raw: string | null): TimerState => {
  if (!raw) return initialState;
  try {
    const parsed = JSON.parse(raw) as Partial<TimerState>;
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return initialState;
    if (!Array.isArray(parsed.invoices)) return initialState;
    return { ...initialState, ...parsed };
  } catch {
    return initialState;
  }
};
