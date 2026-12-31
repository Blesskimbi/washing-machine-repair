import { buildBill, type Bill } from "./bill";
import type { Currency, Job, PayMethod, Segment } from "./job";
import { startedAt, termsInForce, workedMs } from "./job";

/** A job that has been paid for, frozen at the moment it was settled.
 *  The bill is stored as figures, not as terms, so a later rate change
 *  can never move an invoice that has already been handed over. */
export type PastInvoice = {
  id: string;
  /** Filed the moment the work is finished, so it sits here unpaid
   *  until the customer settles it. That is what fills the Unpaid tab. */
  paid: boolean;
  /** the numbers the invoice and receipt screens showed, kept so history
   *  and the documents the customer holds always agree */
  orderId: string;
  invoiceNo: string;
  receiptNo: string;
  transactionId: string;
  /** when the customer accepted, and when they paid */
  startedAt: number;
  paidAt: number;
  /** the stretches of work, so the history can show the hours behind the total */
  segments: Segment[];
  worked: number;
  currency: Currency;
  bill: Bill;
  method: PayMethod | null;
  /** seeded sample data, labelled as such wherever it is shown */
  demo?: boolean;
};

/** Invoices are numbered from 1024 so the seeded samples below, which sit
 *  under it, can never collide with one minted from real work. */
export const FIRST_INVOICE_NO = 1024;

/** How many real invoices have been filed. The order, invoice and receipt
 *  numbers all count from this, so they stay put across a refresh without
 *  a counter of their own, and the seeded samples never move them. */
export const filedCount = (history: PastInvoice[]) =>
  history.filter((i) => !i.demo).length;

export const invoiceNo = (history: PastInvoice[]) =>
  FIRST_INVOICE_NO + filedCount(history);

/** File a finished job as an unpaid invoice. `at` is the moment the work
 *  finished - the bill is raised then, not when it is settled. */
export function archive(job: Job, history: PastInvoice[], at: number): PastInvoice {
  const terms = termsInForce(job);
  const worked = workedMs(job, at);

  return {
    id: `HW-${invoiceNo(history)}`,
    paid: false,
    orderId: job.orderId,
    invoiceNo: job.invoiceNo,
    receiptNo: job.receiptNo,
    transactionId: job.transactionId,
    startedAt: startedAt(job) || terms.acceptedAt || at,
    paidAt: 0,
    segments: job.segments,
    worked,
    currency: terms.currency,
    bill: buildBill(terms, worked, job.parts),
    method: null,
  };
}

/** Settle a filed invoice. One-way: an invoice paid stays paid. */
export const markInvoicePaid = (
  history: PastInvoice[],
  id: string,
  method: PayMethod,
  at: number
): PastInvoice[] =>
  history.map((i) => (i.id === id && !i.paid ? { ...i, paid: true, paidAt: at, method } : i));

/** The invoice a job was filed as, found by the number it was given. */
export const invoiceOf = (history: PastInvoice[], invoiceNo: string) =>
  history.find((i) => i.invoiceNo === invoiceNo) ?? null;

/** Worked and paused time for one stretch-to-stretch session. A gap
 *  between two segments is a pause; time after the last one is not. */
export const pausedMs = (segments: Segment[]) => {
  if (segments.length < 2) return 0;
  const first = segments[0].startedAt;
  const last = segments[segments.length - 1].endedAt || first;
  const worked = segments.reduce((sum, s) => sum + Math.max(0, (s.endedAt || s.startedAt) - s.startedAt), 0);
  return Math.max(0, last - first - worked);
};

/** Totals for the history.
 *
 *  Time and the invoice count add up across everything. Money does not:
 *  there is no exchange rate anywhere in this app, so toman and dollars
 *  are returned as separate figures, one per currency actually used, in
 *  the order they first appear. A caller that wants "the total" has to
 *  decide how to show two of them, which is the point. */
export const historyTotals = (history: PastInvoice[]) => {
  const money = new Map<Currency, number>();
  for (const invoice of history) {
    money.set(invoice.currency, (money.get(invoice.currency) ?? 0) + invoice.bill.total);
  }

  return {
    worked: history.reduce((sum, i) => sum + i.worked, 0),
    count: history.length,
    money: [...money].map(([currency, total]) => ({ currency, total })),
  };
};
