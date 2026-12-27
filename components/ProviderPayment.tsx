"use client";
import { amount, type Bill } from "@/lib/bill";
import { durationPhrase } from "@/lib/billing";
import { COMMISSION_RATE, DEMO_BANK_LAST4, settlement } from "@/lib/invoice";
import type { Lang, Strings } from "@/lib/i18n";
import type { Job } from "@/lib/job";
import DocResult from "./DocResult";

type Props = {
  t: Strings;
  lang: Lang;
  job: Job;
  bill: Bill;
  worked: number;
  details: { service: string; customer: string };
};

/** The technician's side of the same payment: what the customer paid,
 *  what HyWork takes, and what is left. Commission and net come from one
 *  constant and are rounded so the two add back to the total exactly. */
export default function ProviderPayment({ t, lang, job, bill, worked, details }: Props) {
  const c = bill.currency;
  const { commission, net } = settlement(bill.total, c);
  const pct = (COMMISSION_RATE * 100).toLocaleString(lang === "fa" ? "fa-IR" : "en-US");

  return (
    <article className="card doc">
      <DocResult
        title={t.paymentReceived}
        body={t.paymentReceivedBody}
        figure={amount(bill.total, c, lang)}
        badge={t.paymentConfirmed}
        thumbAlt={t.orderThumbAlt}
      />

      <section className="doc-section">
        <h3 className="doc-section-title">{t.orderInformation}</h3>
        <dl className="rows rows-tight">
          <div className="rows-line">
            <dt>{t.orderIdLabel}</dt>
            <dd className="num">{job.orderId || "—"}</dd>
          </div>
          <div className="rows-line">
            <dt>{t.customer}</dt>
            <dd>{details.customer}</dd>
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

      <section className="doc-section">
        <h3 className="doc-section-title">{t.paymentBreakdown}</h3>
        <dl className="rows rows-tight">
          <div className="rows-line">
            <dt>{t.totalCustomerPayment}</dt>
            <dd className="num">{amount(bill.total, c, lang)}</dd>
          </div>
          <div className="rows-line">
            <dt>
              {t.commissionLabel}
              <span className="label">
                {" "}
                ({t.example} {pct}
                {t.percent})
              </span>
            </dt>
            <dd className="num">−{amount(commission, c, lang)}</dd>
          </div>
        </dl>
      </section>

      <div className="receipt-total doc-total">
        <span className="label">{t.netEarnings}</span>
        <strong className="num">{amount(net, c, lang)}</strong>
      </div>

      <section className="doc-section">
        <h3 className="doc-section-title">{t.settlementInfo}</h3>
        <dl className="rows rows-tight">
          <div className="rows-line">
            <dt>{t.settlementStatus}</dt>
            <dd>
              <span className="badge badge-paused">{t.pendingSettlement}</span>
            </dd>
          </div>
          <div className="rows-line">
            <dt>{t.bankAccount}</dt>
            <dd>
              <span className="num" dir="ltr">
                •••• {DEMO_BANK_LAST4}
              </span>
              <span className="tag demo-tag">{t.demoData}</span>
            </dd>
          </div>
          <div className="rows-line">
            <dt>{t.settlementMethod}</dt>
            <dd>{t.bankTransfer}</dd>
          </div>
        </dl>
      </section>
    </article>
  );
}
