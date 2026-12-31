import { buildBill } from "./bill";
import type { Agreement, Currency, Segment } from "./job";
import type { PastInvoice } from "./history";

/** Sample invoices, seeded once on a first run so the history has
 *  something to show before any real job has been paid for. Every one is
 *  marked `demo: true` and labelled in the UI, and they are numbered
 *  below 1024 so they never collide with a minted invoice.
 *  Delete this file and the seed call in JobProvider to ship without them. */

const DAY = 86_400_000;
const MIN = 60_000;

/** The two currencies bill at their own rates. Nothing is converted
 *  between them, here or anywhere else. */
const RATES: Record<Currency, Agreement> = {
  IRR: { currency: "IRR", rate: 1_000_000, callOut: 0, minimum: 0, estimateMin: 45, acceptedAt: 0 },
  USD: { currency: "USD", rate: 20, callOut: 0, minimum: 0, estimateMin: 45, acceptedAt: 0 },
};

/** 09:30 local time, `daysAgo` days back. */
const morningOf = (daysAgo: number) => {
  const d = new Date(Date.now() - daysAgo * DAY);
  d.setHours(9, 30, 0, 0);
  return d.getTime();
};

/** A finished job: starts at `from`, works `activeMin` split either side of
 *  one pause of `pauseMin`. The bill comes from the real billing rule. */
function sample(
  id: string,
  from: number,
  activeMin: number,
  pauseMin: number,
  currency: Currency = "IRR",
  seq = 0,
  paid = true
): PastInvoice {
  const terms = RATES[currency];
  const firstHalf = Math.floor(activeMin / 2);
  const resumeAt = from + (firstHalf + pauseMin) * MIN;
  const endedAt = resumeAt + (activeMin - firstHalf) * MIN;

  const segments: Segment[] = [
    { startedAt: from, endedAt: from + firstHalf * MIN },
    { startedAt: resumeAt, endedAt },
  ];
  const worked = activeMin * MIN;

  return {
    id,
    paid,
    orderId: `HY-${10_240 + seq}`,
    invoiceNo: `HW-1405-${String(236 + seq).padStart(5, "0")}`,
    receiptNo: `RC-1405-${String(236 + seq).padStart(5, "0")}`,
    transactionId: `${840_000_000 + seq * 1_111}`,
    startedAt: from,
    paidAt: paid ? endedAt + 4 * MIN : 0,
    segments,
    worked,
    currency: terms.currency,
    bill: buildBill(terms, worked, []),
    method: paid ? "cash" : null,
    demo: true,
  };
}

export const seedHistory = (): PastInvoice[] => [
  sample("HW-1022", morningOf(9), 95, 12, "IRR", 1),
  sample("HW-1021", morningOf(6), 72, 5, "USD", 2),
  // one left unpaid, so both tabs have something to show on a first run
  sample("HW-1023", morningOf(4), 129, 9, "IRR", 3, false),
];
