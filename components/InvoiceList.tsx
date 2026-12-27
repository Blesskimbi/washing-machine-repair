"use client";
import { durationPhrase, jalaliDate, toman } from "@/lib/format";
import type { Lang, Strings } from "@/lib/i18n";
import { activeMs, type Invoice } from "@/lib/timer";

type Props = {
  t: Strings;
  lang: Lang;
  invoices: Invoice[];
  onPick: (id: string) => void;
};

const totals = (invoice: Invoice) => ({
  active: invoice.sessions.reduce((sum, s) => sum + activeMs(s, s.endedAt), 0),
  cost: invoice.sessions.reduce((sum, s) => sum + s.cost, 0),
});

/** The simple list behind the order number: every invoice, newest first,
 *  with enough on each row to tell them apart. */
export default function InvoiceList({ t, lang, invoices, onPick }: Props) {
  if (!invoices.length) {
    return <p className="empty">{t.emptyInvoices}</p>;
  }

  return (
    <ul className="invoice-list">
      {[...invoices].reverse().map((invoice) => {
        const { active, cost } = totals(invoice);
        return (
          <li key={invoice.id}>
            <button className="invoice-row" onClick={() => onPick(invoice.id)}>
              <span className="invoice-row-main">
                <span className="invoice-id num">{invoice.id}</span>
                <span className="label">
                  {jalaliDate(invoice.createdAt, lang)} ·{" "}
                  {invoice.sessions.length} {t.sessionCount} · {durationPhrase(active, lang)}
                </span>
              </span>

              <span className="invoice-row-end">
                <strong className="num">{toman(cost, lang)}</strong>
                <span className="tag">
                  {invoice.demo
                    ? t.demoInvoice
                    : invoice.closedAt
                      ? t.invoiceClosed
                      : t.invoiceOpen}
                </span>
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
