import { buildBill } from "./bill";
import type { Agreement, Segment } from "./job";
import type { PastInvoice } from "./history";

/** Sample invoices, seeded once on a first run so the history has
 *  something to show before any real job has been paid for. Every one is
 *  marked `demo: true` and labelled in the UI, and they are numbered
 *  below 1024 so they never collide with a minted invoice.
 *  Delete this file and the seed call in JobProvider to ship without them. */

const DAY = 86_400_000;
const MIN = 60_000;

const terms: Agreement = {
  currency: "IRR",
  rate: 1_000_000,
  callOut: 0,
  minimum: 0,
  estimateMin: 45,
  acceptedAt: 0,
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
  pauseMin: number
): PastInvoice {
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
    startedAt: from,
    paidAt: endedAt + 4 * MIN,
    segments,
    worked,
    currency: terms.currency,
    bill: buildBill(terms, worked, []),
    method: "cash",
    demo: true,
  };
}

export const seedHistory = (): PastInvoice[] => [
  sample("HW-1022", morningOf(9), 95, 12),
  sample("HW-1023", morningOf(4), 129, 9),
];
