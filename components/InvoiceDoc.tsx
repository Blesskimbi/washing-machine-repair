"use client";
import { amount, type Bill, type LineKey } from "@/lib/bill";
import {
  billableMinutes,
  dayDate,
  durationPhrase,
  perMinuteRate,
  timeOfDay,
} from "@/lib/billing";
import type { Lang, Strings } from "@/lib/i18n";
import { startedAt, type Agreement, type Job } from "@/lib/job";
import OrderThumb from "./OrderThumb";

type Props = {
  t: Strings;
  lang: Lang;
  job: Job;
  terms: Agreement;
  bill: Bill;
  worked: number;
  details: { service: string; technician: string };
};

/** The invoice the customer reads before paying.
 *
 *  Two kinds of row live in the cost breakdown and they are kept apart on
 *  purpose. The reference rows - the hourly rate, the per-minute rate -
 *  explain how the figure was reached and are not money owed; only the
 *  charge rows below them add up, and they add up to the total exactly.
 *  The per-minute rate is rounded for display and nothing is ever
 *  computed from it. */
export default function InvoiceDoc({ t, lang, job, terms, bill, worked, details }: Props) {
  const c = terms.currency;
  const n = (v: number) => v.toLocaleString(lang === "fa" ? "fa-IR" : "en-US");

  const lineLabel: Record<LineKey, string> = {
    callOut: t.callOut,
    labour: t.serviceFee,
    minimum: t.minTopUp,
    parts: t.parts,
  };

  const began = startedAt(job);
  const paid = job.phase === "paid";

  return (
    <article className="card doc">
      <header className="doc-head">
        <OrderThumb alt={t.orderThumbAlt} large />
        <div className="doc-head-text">
          <h2 className="doc-title">{t.invoiceTitle}</h2>
          <dl className="doc-meta">
            <div className="rows-line">
              <dt>{t.invoiceNumber}</dt>
              <dd className="num">{job.invoiceNo || "—"}</dd>
            </div>
            <div className="rows-line">
              <dt>{t.orderIdLabel}</dt>
              <dd className="num">{job.orderId || "—"}</dd>
            </div>
            <div className="rows-line">
              <dt>{t.statusLabel}</dt>
              <dd>{t.statusCompleted}</dd>
            </div>
          </dl>
        </div>
      </header>

      <section className="doc-section">
        <h3 className="doc-section-title">{t.serviceInfo}</h3>
        <dl className="rows rows-tight">
          <div className="rows-line">
            <dt>{t.serviceTitleLabel}</dt>
            <dd>{details.service}</dd>
          </div>
          <div className="rows-line">
            <dt>{t.serviceProvider}</dt>
            <dd>{details.technician}</dd>
          </div>
          <div className="rows-line">
            <dt>{t.orderNumber}</dt>
            <dd className="num">{job.orderId || "—"}</dd>
          </div>
        </dl>
      </section>

      <section className="doc-section">
        <h3 className="doc-section-title">{t.workTimeReport}</h3>
        <dl className="rows rows-tight">
          <div className="rows-line">
            <dt>{t.startTime}</dt>
            <dd className="num">{began ? timeOfDay(began, lang) : "—"}</dd>
          </div>
          <div className="rows-line">
            <dt>{t.endTime}</dt>
            <dd className="num">
              {job.finishedAt ? timeOfDay(job.finishedAt, lang) : "—"}
            </dd>
          </div>
          <div className="rows-line">
            <dt>{t.totalWorkingTime}</dt>
            <dd className="num">{durationPhrase(worked, lang)}</dd>
          </div>
          <div className="rows-line">
            <dt>{t.billableTime}</dt>
            <dd className="num">
              {n(billableMinutes(worked))} {t.minutesUnit}
            </dd>
          </div>
        </dl>
      </section>

      <section className="doc-section">
        <h3 className="doc-section-title">{t.costBreakdown}</h3>

        <dl className="rows rows-tight doc-reference">
          <div className="rows-line">
            <dt>{t.rate}</dt>
            <dd className="num">{amount(terms.rate, c, lang)}</dd>
          </div>
          <div className="rows-line">
            <dt>{t.perMinuteRateLabel}</dt>
            <dd className="num">{amount(perMinuteRate(terms.rate), c, lang)}</dd>
          </div>
        </dl>
        <p className="doc-reference-note">{t.forReference}</p>

        <dl className="rows rows-tight">
          {bill.lines.map((line) => (
            <div className="rows-line" key={line.key}>
              <dt>{lineLabel[line.key]}</dt>
              <dd className="num">{amount(line.amount, c, lang)}</dd>
            </div>
          ))}
          {/* Always shown, always zero for now: there is no editing for
              either of these yet, and a customer should still see that
              nothing extra was added and nothing taken off. */}
          <div className="rows-line">
            <dt>{t.additionalCharges}</dt>
            <dd className="num">{amount(0, c, lang)}</dd>
          </div>
          <div className="rows-line">
            <dt>{t.discount}</dt>
            <dd className="num">{amount(0, c, lang)}</dd>
          </div>
        </dl>
      </section>

      <div className="receipt-total doc-total">
        <span className="label">{t.totalDue}</span>
        <strong className="num">{amount(bill.total, c, lang)}</strong>
      </div>

      <dl className="rows rows-tight">
        <div className="rows-line">
          <dt>{t.paymentStatus}</dt>
          <dd>
            <span className={`badge ${paid ? "badge-done" : "badge-paused"}`}>
              {paid ? t.chipPaid : t.pendingPayment}
            </span>
          </dd>
        </div>
        <div className="rows-line">
          <dt>{t.invoiceDate}</dt>
          <dd className="num">
            {job.finishedAt ? dayDate(job.finishedAt, lang) : "—"}
          </dd>
        </div>
      </dl>
    </article>
  );
}
