"use client";
import { amount, type LineKey } from "@/lib/bill";
import { dayDate, durationPhrase, timeOfDay } from "@/lib/billing";
import { pausedMs, type PastInvoice } from "@/lib/history";
import type { Lang, Strings } from "@/lib/i18n";

type Props = {
  t: Strings;
  lang: Lang;
  invoice: PastInvoice;
};

/** One past invoice opened up: the stretches of work behind it, then the
 *  same bill lines the customer approved on the day. */
export default function InvoiceDetail({ t, lang, invoice }: Props) {
  const lineLabel: Record<LineKey, string> = {
    callOut: t.callOut,
    labour: t.labour,
    minimum: t.minTopUp,
    parts: t.parts,
  };

  const paused = pausedMs(invoice.segments);

  return (
    <section className="card detail">
      <div className="row">
        <div>
          <div className="job-title num">{invoice.id}</div>
          <div className="label">
            {t.paidOn} {dayDate(invoice.paidAt, lang)}
          </div>
        </div>
        {invoice.demo ? (
          <span className="tag">{t.demoInvoice}</span>
        ) : (
          invoice.method && <span className="badge">{t[invoice.method]}</span>
        )}
      </div>

      <div className="summary-grid">
        <div>
          <span className="eyebrow">{t.totalActive}</span>
          <strong className="num">{durationPhrase(invoice.worked, lang)}</strong>
        </div>
        <div>
          <span className="eyebrow">{t.totalCost}</span>
          <strong className="num">
            {amount(invoice.bill.total, invoice.currency, lang)}
          </strong>
        </div>
      </div>

      <div className="eyebrow detail-head">{t.workedHours}</div>

      <ol className="stretches">
        {invoice.segments.map((segment, i) => (
          <li key={segment.startedAt} className="stretch">
            <div className="stretch-no num">
              {t.stretch} {(i + 1).toLocaleString(lang === "fa" ? "fa-IR" : "en-US")}
            </div>
            <dl className="stretch-grid">
              <div className="rows-line">
                <dt>{t.startTime}</dt>
                <dd className="num">{timeOfDay(segment.startedAt, lang)}</dd>
              </div>
              <div className="rows-line">
                <dt>{t.endTime}</dt>
                <dd className="num">{timeOfDay(segment.endedAt, lang)}</dd>
              </div>
              <div className="rows-line">
                <dt>{t.activeFor}</dt>
                <dd className="num">
                  {durationPhrase(
                    Math.max(0, segment.endedAt - segment.startedAt),
                    lang
                  )}
                </dd>
              </div>
            </dl>
          </li>
        ))}
      </ol>

      {paused > 0 && (
        <p className="note note-start meta">
          <bdi>
            {t.pausedFor} {durationPhrase(paused, lang)}
          </bdi>
          <span>{t.notCharged}</span>
        </p>
      )}

      <dl className="rows">
        {invoice.bill.lines.map((line) => (
          <div className="rows-line" key={line.key}>
            <dt>{lineLabel[line.key]}</dt>
            <dd className="num">{amount(line.amount, invoice.currency, lang)}</dd>
          </div>
        ))}
      </dl>

      <div className="receipt-total">
        <span className="label">{t.total}</span>
        <strong className="num">
          {amount(invoice.bill.total, invoice.currency, lang)}
        </strong>
      </div>
    </section>
  );
}
