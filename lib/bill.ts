import type { Lang } from "./i18n";
import { cost } from "./billing";
import type { Agreement, Currency, Part } from "./job";

export type LineKey = "callOut" | "labour" | "minimum" | "parts";
export type BillLine = { key: LineKey; amount: number };

export type Bill = {
  currency: Currency;
  lines: BillLine[];
  /** true while the minimum charge is doing the work, not the clock */
  minimumApplied: boolean;
  total: number;
};

/** Whole toman, or cents. Every line is rounded the same way and the
 *  total is the sum of the rounded lines, so a customer reading the
 *  breakdown down the page always arrives at the number we show. */
export const round = (value: number, currency: Currency) =>
  currency === "USD" ? Math.round(value * 100) / 100 : Math.round(value);

/** total = call-out + max(minimum, labour) + parts
 *  With a call-out and minimum of 0 and no parts this is exactly
 *  cost(), so $20/hour for 1:27:00 is still $29.00. */
export function buildBill(terms: Agreement, worked: number, parts: Part[]): Bill {
  const c = terms.currency;
  const labour = cost(worked, terms.rate);
  const topUp = Math.max(0, terms.minimum - labour);
  const partsTotal = parts.reduce((sum, p) => sum + p.price, 0);

  const lines: BillLine[] = [];
  if (terms.callOut > 0) lines.push({ key: "callOut", amount: round(terms.callOut, c) });
  lines.push({ key: "labour", amount: round(labour, c) });
  if (topUp > 0) lines.push({ key: "minimum", amount: round(topUp, c) });
  if (partsTotal > 0) lines.push({ key: "parts", amount: round(partsTotal, c) });

  return {
    currency: c,
    lines,
    minimumApplied: topUp > 0,
    total: lines.reduce((sum, line) => sum + line.amount, 0),
  };
}

/** What the job is expected to come to, if it runs for the estimated time. */
export const estimateTotal = (terms: Agreement) =>
  buildBill(terms, terms.estimateMin * 60000, []).total;

/** Digits and the unit word follow the language; the currency decides
 *  which unit word and how many decimals. */
export function amount(value: number, currency: Currency, lang: Lang) {
  const locale = lang === "fa" ? "fa-IR" : "en-US";

  if (currency === "USD") {
    const n = value.toLocaleString(locale, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
    return lang === "fa" ? `${n} دلار` : `$${n}`;
  }

  const n = Math.round(value).toLocaleString(locale);
  return lang === "fa" ? `${n} تومان` : `${n} toman`;
}

export const minutes = (value: number, lang: Lang) =>
  value.toLocaleString(lang === "fa" ? "fa-IR" : "en-US");
