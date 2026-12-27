"use client";
import { amount, type Bill } from "@/lib/bill";
import { dayDate, durationPhrase } from "@/lib/billing";
import type { Lang, Strings } from "@/lib/i18n";
import type { Job } from "@/lib/job";
import DocResult from "./DocResult";
import { Download, Star } from "./icons";

type Props = {
  t: Strings;
  lang: Lang;
  job: Job;
  bill: Bill;
  worked: number;
  details: { service: string; technician: string };
};

export const methodLabel = (t: Strings, method: Job["method"]) =>
  method === "cash" ? t.cash : method === "card" ? t.card : method === "online" ? t.online : "—";

/** What the customer keeps once they have paid. "Download receipt" goes
 *  through the browser's own print-to-PDF; see the print rules in
 *  app/globals.css. No library, nothing to install. */
export default function CustomerReceipt({ t, lang, job, bill, worked, details }: Props) {
  return (
    <article className="card doc">
      <DocResult
        title={t.paymentSuccessful}
        body={t.paymentSuccessBody}
        figure={amount(bill.total, bill.currency, lang)}
        badge={t.chipPaid}
        thumbAlt={t.orderThumbAlt}
      />

      <section className="doc-section">
        <h3 className="doc-section-title">{t.paymentReceipt}</h3>
        <dl className="rows rows-tight">
          <div className="rows-line">
            <dt>{t.receiptNumberLabel}</dt>
            <dd className="num">{job.receiptNo || "—"}</dd>
          </div>
          <div className="rows-line">
            <dt>{t.orderIdLabel}</dt>
            <dd className="num">{job.orderId || "—"}</dd>
          </div>
          <div className="rows-line">
            <dt>{t.paymentDate}</dt>
            <dd className="num">{job.paidAt ? dayDate(job.paidAt, lang) : "—"}</dd>
          </div>
          <div className="rows-line">
            <dt>{t.paidWith}</dt>
            <dd>{methodLabel(t, job.method)}</dd>
          </div>
          <div className="rows-line">
            <dt>{t.transactionIdLabel}</dt>
            <dd>
              <span className="num">{job.transactionId || "—"}</span>
              <span className="tag demo-tag">{t.demoData}</span>
            </dd>
          </div>
        </dl>
      </section>

      <section className="doc-section">
        <h3 className="doc-section-title">{t.serviceSummary}</h3>
        <dl className="rows rows-tight">
          <div className="rows-line">
            <dt>{t.serviceProvider}</dt>
            <dd>{details.technician}</dd>
          </div>
          <div className="rows-line">
            <dt>{t.serviceTitleLabel}</dt>
            <dd>{details.service}</dd>
          </div>
          <div className="rows-line">
            <dt>{t.worked}</dt>
            <dd className="num">{durationPhrase(worked, lang)}</dd>
          </div>
        </dl>
      </section>

      <div className="receipt-total doc-total">
        <span className="label">{t.totalPaid}</span>
        <strong className="num">{amount(bill.total, bill.currency, lang)}</strong>
      </div>

      <section className="doc-section no-print">
        <h3 className="doc-section-title">{t.whatsNext}</h3>
        <p className="note note-start">{t.whatsNextBody}</p>

        <div className="actions" style={{ marginTop: 12 }}>
          <button className="ghost" disabled>
            <Star size={16} />
            {t.rateProvider}
          </button>
          <button className="link" onClick={() => window.print()}>
            <Download size={16} />
            {t.downloadReceipt}
          </button>
        </div>
      </section>
    </article>
  );
}
