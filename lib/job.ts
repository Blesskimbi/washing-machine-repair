import type { Lang } from "./i18n";
import { parseRate } from "./billing";

export type Phase = "agree" | "work" | "review" | "paid";
export type Currency = "IRR" | "USD";
/** No gateway exists. "online" is a demo settlement, like the other two. */
export type PayMethod = "cash" | "card" | "online";

/** One stretch of work. endedAt 0 means it is still open.
 *  reason is filled in from step 2 (pause reasons). */
export type Segment = { startedAt: number; endedAt: number; reason?: string };

/** Filled in from step 2 (parts). */
export type Part = { label: string; price: number };

/** The currency belongs to the language: Persian bills in toman, English
 *  in dollars. There is no converting between them anywhere in the app -
 *  each currency keeps its own figures, and an amount is only ever shown
 *  with the unit it was entered in. */
export const currencyFor = (lang: Lang): Currency => (lang === "en" ? "USD" : "IRR");

/** What the technician can still change. Every amount is held per
 *  currency, so switching language shows that currency's own figure and
 *  never carries a number across. There is deliberately no `currency`
 *  field: while a job is unlocked the currency is derived from the
 *  language, and once accepted it is frozen in the agreement, so the two
 *  can never disagree. */
export type Terms = {
  rate: Record<Currency, string>;
  callOut: Record<Currency, string>;
  minimum: Record<Currency, string>;
  estimateMin: string;
};

/** The terms the customer accepted. Numbers, frozen, with their currency. */
export type Agreement = {
  currency: Currency;
  rate: number;
  callOut: number;
  minimum: number;
  estimateMin: number;
  acceptedAt: number;
};

/** A customer's objection to the recorded time or the charges. It blocks
 *  payment until the technician marks it resolved. resolvedAt 0 means it
 *  is still open. */
export type Dispute = { reason: string; at: number; resolvedAt: number };

export type Job = {
  lang: Lang;
  phase: Phase;
  terms: Terms;
  agreement: Agreement | null;
  segments: Segment[];
  parts: Part[];
  finishedAt: number;
  reported: boolean;
  dispute: Dispute | null;
  method: PayMethod | null;
  paidAt: number;
  /** Minted once, by the action named, and never recomputed: these have
   *  to read the same after a refresh. Empty until that point. */
  orderId: string;
  invoiceNo: string;
  receiptNo: string;
  transactionId: string;
};

export const initialJob: Job = {
  lang: "fa",
  phase: "agree",
  terms: {
    rate: { IRR: "1000000", USD: "20" },
    callOut: { IRR: "0", USD: "0" },
    minimum: { IRR: "0", USD: "0" },
    estimateMin: "45",
  },
  agreement: null,
  segments: [],
  parts: [],
  finishedAt: 0,
  reported: false,
  dispute: null,
  method: null,
  paidAt: 0,
  orderId: "",
  invoiceNo: "",
  receiptNo: "",
  transactionId: "",
};

/** Worked time, summed from the timeline. Paused gaps are simply not in it. */
export const workedMs = (job: Job, at: number) =>
  job.segments.reduce((sum, s) => sum + Math.max(0, (s.endedAt || at) - s.startedAt), 0);

export const isRunning = (job: Job) => job.segments.some((s) => !s.endedAt);

export const startedAt = (job: Job) => job.segments[0]?.startedAt ?? 0;

/** True once the customer has accepted: the figures and the currency are
 *  settled and nothing the technician does afterwards may move them. */
export const isLocked = (job: Job) => job.agreement !== null;

/** The currency this job is billed in: the one frozen into the agreement
 *  if it has been accepted, otherwise the language's own. */
export const currencyInForce = (job: Job): Currency =>
  job.agreement ? job.agreement.currency : currencyFor(job.lang);

/** The terms in force: the agreement once accepted, the draft before that. */
export const termsInForce = (job: Job): Agreement => {
  if (job.agreement) return job.agreement;
  const c = currencyFor(job.lang);
  return {
    currency: c,
    rate: parseRate(job.terms.rate[c]),
    callOut: parseRate(job.terms.callOut[c]),
    minimum: parseRate(job.terms.minimum[c]),
    estimateMin: parseRate(job.terms.estimateMin),
    acceptedAt: 0,
  };
};

/** Language can change at any point. Before the customer accepts it takes
 *  the currency with it, because the currency is derived from it. After
 *  that the agreement holds the currency, so switching language changes
 *  the words on screen and nothing else. */
export const setLang = (job: Job, lang: Lang): Job => ({ ...job, lang });

/** A clean job, keeping the language and whatever charges were set up. */
export const freshJob = (from: Job): Job => ({
  ...initialJob,
  lang: from.lang,
  terms: from.terms,
});

/** The order exists from the moment the customer accepts, so its id is
 *  minted here and carried by every screen afterwards. */
export const accept = (job: Job, at: number, orderId: string): Job => ({
  ...job,
  phase: "work",
  agreement: { ...termsInForce(job), acceptedAt: at },
  segments: [{ startedAt: at, endedAt: 0 }],
  orderId,
});

export const pause = (job: Job, at: number): Job => ({
  ...job,
  segments: job.segments.map((s) => (s.endedAt ? s : { ...s, endedAt: at })),
});

export const resume = (job: Job, at: number): Job =>
  isRunning(job) ? job : { ...job, segments: [...job.segments, { startedAt: at, endedAt: 0 }] };

/** Finishing the work is what raises the invoice, so the invoice number
 *  is minted here rather than at payment. */
export const finish = (job: Job, at: number, invoiceNo: string): Job => ({
  ...pause(job, at),
  phase: "review",
  finishedAt: at,
  invoiceNo,
});

/** An open dispute blocks this; see disputeIsOpen. */
export const markPaid = (
  job: Job,
  method: PayMethod,
  at: number,
  receipt: { receiptNo: string; transactionId: string }
): Job => ({
  ...job,
  phase: "paid",
  method,
  paidAt: at,
  receiptNo: receipt.receiptNo,
  transactionId: receipt.transactionId,
});

/** True while the customer's objection is still standing. Payment is held
 *  until the technician resolves it. */
export const disputeIsOpen = (job: Job) => !!job.dispute && !job.dispute.resolvedAt;

export const raiseDispute = (job: Job, reason: string, at: number): Job => ({
  ...job,
  dispute: { reason: reason.trim(), at, resolvedAt: 0 },
});

export const resolveDispute = (job: Job, at: number): Job =>
  job.dispute ? { ...job, dispute: { ...job.dispute, resolvedAt: at } } : job;

/** Demo helper: slide the whole job back, so worked time grows by exactly
 *  `ms` and the timeline keeps its order and its gaps. */
export const bump = (job: Job, ms: number): Job => ({
  ...job,
  segments: job.segments.map((s) => ({
    ...s,
    startedAt: s.startedAt - ms,
    endedAt: s.endedAt ? s.endedAt - ms : 0,
  })),
});
