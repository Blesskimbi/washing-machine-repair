"use client";
import { amount } from "@/lib/bill";
import { dayDate, durationPhrase } from "@/lib/billing";
import type { Lang, Strings } from "@/lib/i18n";
import type { PastInvoice } from "@/lib/history";

type Props = {
  t: Strings;
  lang: Lang;
  invoice: PastInvoice;
  selected: boolean;
  onPick: () => void;
};

/** One line in the list of past invoices: enough to tell them apart,
 *  and the total at the far end where the eye looks for money. */
export default function InvoiceRow({ t, lang, invoice, selected, onPick }: Props) {
  return (
    <li>
      <button
        className={`invoice-row${selected ? " on" : ""}`}
        onClick={onPick}
        aria-current={selected ? "true" : undefined}
      >
        <span className="invoice-row-main">
          <span className="invoice-id num">{invoice.id}</span>
          <span className="label meta">
            <bdi>{dayDate(invoice.paidAt, lang)}</bdi>
            <bdi>{durationPhrase(invoice.worked, lang)}</bdi>
          </span>
        </span>

        <span className="invoice-row-end">
          <strong className="num">{amount(invoice.bill.total, invoice.currency, lang)}</strong>
          {invoice.demo && <span className="tag">{t.demoInvoice}</span>}
        </span>
      </button>
    </li>
  );
}
