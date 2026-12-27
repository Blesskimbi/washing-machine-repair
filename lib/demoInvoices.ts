import { costOf } from "./billing.ts";
import type { Invoice, Session } from "./timer.ts";

/** Sample data, seeded once on a first run so "previous invoices" has
 *  something to show before any real work exists. Every one of these is
 *  closed, fully paid, marked `demo: true` and labelled in the UI, and they
 *  are numbered below 1024 so they can never collide with a minted invoice.
 *  Delete this file and the seed call in TimerProvider to ship without them. */

const DAY = 86_400_000;
const MIN = 60_000;
const RATE = 500_000;

/** A finished session: starts at `startedAt`, works `activeMin`, with one
 *  pause of `pauseMin` in the middle. Cost follows the real billing rule. */
function demoSession(
  id: string,
  startedAt: number,
  activeMin: number,
  pauseMin: number
): Session {
  const firstHalf = Math.floor(activeMin / 2);
  const resumeAt = startedAt + (firstHalf + pauseMin) * MIN;
  const endedAt = resumeAt + (activeMin - firstHalf) * MIN;

  return {
    id,
    segments: [
      { startedAt, endedAt: startedAt + firstHalf * MIN },
      { startedAt: resumeAt, endedAt },
    ],
    startedAt,
    endedAt,
    rate: RATE,
    cost: costOf(activeMin * MIN, RATE),
    paid: true,
  };
}

/** 09:30 local time, `daysAgo` days back. */
const morningOf = (daysAgo: number) => {
  const d = new Date(Date.now() - daysAgo * DAY);
  d.setHours(9, 30, 0, 0);
  return d.getTime();
};

export function seedInvoices(): Invoice[] {
  const older = morningOf(9);
  const recent = morningOf(4);

  return [
    {
      id: "HW-1022",
      createdAt: older,
      closedAt: older + 2 * DAY,
      demo: true,
      sessions: [
        demoSession("demo-1022-a", older, 95, 12),
        demoSession("demo-1022-b", older + 5 * 3_600_000, 48, 6),
      ],
    },
    {
      id: "HW-1023",
      createdAt: recent,
      closedAt: recent + DAY,
      demo: true,
      sessions: [demoSession("demo-1023-a", recent, 129, 9)],
    },
  ];
}
