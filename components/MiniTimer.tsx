"use client";
import { usePathname, useRouter } from "next/navigation";
import { amount, buildBill } from "@/lib/bill";
import { clockParts } from "@/lib/billing";
import { text } from "@/lib/i18n";
import { termsInForce } from "@/lib/job";
import { useJob } from "./JobProvider";
import { Pause, Play } from "./icons";

/** The pill that follows the job around the site. Mounted once in the
 *  root layout, so navigating never resets the clock. Hidden while there
 *  is no live work, and on the timer page itself, where the real
 *  controls already sit at the bottom. */
export default function MiniTimer() {
  const timer = useJob();
  const pathname = usePathname();
  const router = useRouter();

  const { job, loaded, running, worked } = timer;
  const t = text[job.lang];

  // /timer runs its own clock and its own bottom bar; a second floating
  // pill there would sit on top of it.
  if (!loaded || job.phase !== "work" || pathname === "/" || pathname === "/timer")
    return null;

  const terms = termsInForce(job);
  const bill = buildBill(terms, worked, job.parts);

  return (
    <div className={`mini ${running ? "is-run" : "is-paused"}`} aria-label={t.miniLabel}>
      <button className="mini-open" onClick={() => router.push("/")} aria-label={t.openTimer}>
        <span className="mini-dot" aria-hidden="true" />
        <span className="mini-time num" dir="ltr">
          {clockParts(worked, job.lang).text}
        </span>
        <span className="mini-cost num">{amount(bill.total, bill.currency, job.lang)}</span>
      </button>

      {running ? (
        <button className="mini-round" onClick={timer.pause} aria-label={t.pause}>
          <Pause size={15} />
        </button>
      ) : (
        <button className="mini-round" onClick={timer.resume} aria-label={t.resume}>
          <Play size={15} />
        </button>
      )}
    </div>
  );
}
