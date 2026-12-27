import { round } from "./bill";
import type { Currency } from "./job";

/* ---------------------------------------------------------------
   Identifiers.

   Every one of these is minted once, by an action, and then stored on
   the job. None of them may be worked out at render time: the screens
   have to survive a refresh showing the same invoice number, the same
   receipt number and the same transaction id.

   The sequence follows the count of real invoices already filed, the
   way lib/history.ts already numbers them, so it survives a refresh for
   free and the seeded samples never move it.
   --------------------------------------------------------------- */

/** First real job lands on the numbers the design mockups show. */
const ORDER_BASE = 10245;
const DOC_BASE = 241;

/** Jalali, because the app is Persian first and that is the year a
 *  customer here would expect on an invoice. It is stamped once and
 *  stored, so it never moves when the language is switched. Swap
 *  "fa-IR" for "en-US" to number by the Gregorian year instead. */
const year = (at: number) =>
  new Date(at).toLocaleDateString("fa-IR-u-nu-latn", { year: "numeric" });

const pad = (n: number, width: number) => String(n).padStart(width, "0");

export const orderId = (seq: number) => `HY-${ORDER_BASE + seq}`;

export const invoiceNumber = (at: number, seq: number) =>
  `HW-${year(at)}-${pad(DOC_BASE + seq, 5)}`;

export const receiptNumber = (at: number, seq: number) =>
  `RC-${year(at)}-${pad(DOC_BASE + seq, 5)}`;

/** Demo only, and labelled as such wherever it is shown. No payment
 *  gateway exists here and no card details are ever collected. */
export const transactionId = () =>
  String(Math.floor(100_000_000 + Math.random() * 900_000_000));

/* ---------------------------------------------------------------
   What HyWork takes, and what the provider is left with.
   --------------------------------------------------------------- */

/** One constant, shown in the UI as an example rather than a real rate. */
export const COMMISSION_RATE = 0.1;

/** Commission and net are rounded so that the two add back up to the
 *  total exactly: net is whatever is left after the rounded commission,
 *  never a second independent rounding. */
export function settlement(total: number, currency: Currency) {
  const commission = round(total * COMMISSION_RATE, currency);
  return { total, commission, net: round(total - commission, currency) };
}

/** Demo settlement details for the provider screen. Marked as demo data
 *  in the UI; there is no real bank account anywhere in this app. */
export const DEMO_BANK_LAST4 = "4821";
