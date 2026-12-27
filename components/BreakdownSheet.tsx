"use client";
import { amount, type Bill, type LineKey } from "@/lib/bill";
import { clock, timeOfDay } from "@/lib/billing";
import type { Lang, Strings } from "@/lib/i18n";
import type { Job } from "@/lib/job";
import Sheet from "./Sheet";

type Props = {
  t: Strings;
  lang: Lang;
  job: Job;
  bill: Bill;
  worked: number;
  onClose: () => void;
};

type Row = { label: string; at: number; note?: string };

/** start, every pause and resume, finish - so "paused time is never
 *  charged" is something the customer can check, not just be told. */
function timeline(job: Job, t: Strings, lang: Lang): Row[] {
  const rows: Row[] = [];

  job.segments.forEach((segment, i) => {
    if (i === 0) {
      rows.push({ label: t.tlStart, at: segment.startedAt });
      return;
    }
    const previous = job.segments[i - 1];
    rows.push({
      label: t.tlPause,
      at: previous.endedAt,
      note: `${clock(segment.startedAt - previous.endedAt, lang)} ${t.notCharged}`,
    });
    rows.push({ label: t.tlResume, at: segment.startedAt });
  });

  // Paused right now: the gap is still open, so it has no length yet.
  const last = job.segments[job.segments.length - 1];
  if (last?.endedAt && !job.finishedAt) rows.push({ label: t.tlPause, at: last.endedAt });

  if (job.finishedAt) rows.push({ label: t.tlFinish, at: job.finishedAt });
  return rows;
}

export default function BreakdownSheet({ t, lang, job, bill, worked, onClose }: Props) {
  const paid = job.phase === "paid";
  const title = paid ? t.receipt : t.breakdown;

  const lineLabel: Record<LineKey, string> = {
    callOut: t.callOut,
    labour: t.labour,
    minimum: t.minTopUp,
    parts: t.parts,
  };

  return (
    <Sheet label={title} onClose={onClose}>
      <h2>{title}</h2>

      <dl className="rows">
        {bill.lines.map((line) => (
          <div className="rows-line" key={line.key}>
            <dt>
              {lineLabel[line.key]}
              {line.key === "labour" && (
                <span className="label"> · {clock(worked, lang)}</span>
              )}
            </dt>
            <dd className="num">{amount(line.amount, bill.currency, lang)}</dd>
          </div>
        ))}
      </dl>

      <div className="receipt-total">
        <span className="label">{t.total}</span>
        <strong className="num">{amount(bill.total, bill.currency, lang)}</strong>
      </div>

      {job.segments.length > 0 && (
        <>
          <div className="job-title" style={{ marginTop: 20 }}>
            {t.timeline}
          </div>
          <dl className="rows rows-tight">
            {timeline(job, t, lang).map((row, i) => (
              <div className="rows-line" key={`${row.label}-${i}`}>
                <dt>
                  {row.label}
                  {row.note && <span className="label"> · {row.note}</span>}
                </dt>
                <dd className="num">{timeOfDay(row.at, lang)}</dd>
              </div>
            ))}
            <div className="rows-line">
              <dt>{t.worked}</dt>
              <dd className="num">{clock(worked, lang)}</dd>
            </div>
          </dl>
        </>
      )}

      {paid && job.method && (
        <dl className="rows rows-tight">
          <div className="rows-line">
            <dt>{t.paidWith}</dt>
            <dd>{job.method === "cash" ? t.cash : t.card}</dd>
          </div>
          <div className="rows-line">
            <dt>{t.paidAtLabel}</dt>
            <dd className="num">{timeOfDay(job.paidAt, lang)}</dd>
          </div>
        </dl>
      )}

      <div className="actions" style={{ marginTop: 16 }}>
        <button className="ghost" data-autofocus onClick={onClose}>
          {t.close}
        </button>
      </div>
    </Sheet>
  );
}
