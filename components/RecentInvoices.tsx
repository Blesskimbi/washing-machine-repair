"use client";
import Link from "next/link";
import { amount } from "@/lib/bill";
import { dayDate, durationPhrase } from "@/lib/billing";
import type { PastInvoice } from "@/lib/history";
import type { Lang, Strings } from "@/lib/i18n";

type Props = {
  t: Strings;
  lang: Lang;
  history: PastInvoice[];
};

const SHOWN = 3;

/** The side-panel glance at what has already been billed. The full list,
 *  with the hours behind each total, lives on /history. */
export default function RecentInvoices({ t, lang, history }: Props) {
  const newest = [...history].reverse().slice(0, SHOWN);

  return (
    <section className="card">
      <div className="row">
        <div className="eyebrow">{t.recent}</div>
        <Link className="link link-anchor" href="/history">
          {t.seeAll}
        </Link>
      </div>

      {!newest.length ? (
        <p className="note note-start">{t.emptyHistory}</p>
      ) : (
        <dl className="rows rows-tight">
          {newest.map((invoice) => (
            <div className="rows-line" key={invoice.id}>
              <dt>
                <span className="num">{invoice.id}</span>
                <span className="recent-sub meta">
                  <bdi>{dayDate(invoice.paidAt, lang)}</bdi>
                  <bdi>{durationPhrase(invoice.worked, lang)}</bdi>
                </span>
              </dt>
              <dd className="num">
                {amount(invoice.bill.total, invoice.currency, lang)}
              </dd>
            </div>
          ))}
        </dl>
      )}
    </section>
  );
}
