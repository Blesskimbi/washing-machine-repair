"use client";
import { useState } from "react";
import Link from "next/link";
import { amount } from "@/lib/bill";
import { durationPhrase } from "@/lib/billing";
import { text } from "@/lib/i18n";
import { historyTotals } from "@/lib/history";
import InvoiceDetail from "@/components/InvoiceDetail";
import InvoiceRow from "@/components/InvoiceRow";
import { useJob } from "@/components/JobProvider";
import { Back, Moon, Sun } from "@/components/icons";
import { useTheme } from "@/components/useTheme";

/** Past invoices, newest first. One column on a phone - the list, then
 *  whichever invoice is open - and two side by side from 1024px up.
 *  The mini timer sits at the bottom of this page while work is live. */
export default function HistoryPage() {
  const { job, history, loaded } = useJob();
  const { theme, toggle: toggleTheme } = useTheme();
  const t = text[job.lang];

  const newest = [...history].reverse();
  const [picked, setPicked] = useState<string | null>(null);
  const invoice = newest.find((i) => i.id === picked) ?? newest[0] ?? null;

  const totals = historyTotals(history);
  const n = (v: number) => v.toLocaleString(job.lang === "fa" ? "fa-IR" : "en-US");

  return (
    <main className="stage stage-history">
      <header className="topbar">
        <Link className="pill pill-link" href="/">
          <Back size={16} />
          {t.backToTimer}
        </Link>
        <div className="topbar-tools">
          <button
            className="icon-pill"
            onClick={toggleTheme}
            aria-label={theme === "dark" ? t.toLight : t.toDark}
          >
            {theme === "dark" ? <Sun /> : <Moon />}
          </button>
        </div>
      </header>

      <div className="head">
        <h1 className="page-title">{t.historyTitle}</h1>
        <p className="label">{t.historyLead}</p>
      </div>

      {!loaded ? null : !history.length ? (
        <p className="empty">{t.emptyHistory}</p>
      ) : (
        <div className="history-grid">
          <section className="card panel-list">
            {/* Stacked, not a row: with one money total per currency this
                line can carry four facts and must not squeeze. */}
            <div className="panel-head">
              <div className="eyebrow">{t.recent}</div>
              {/* Time and the count add up; money is listed once per
                  currency, never summed across them. */}
              <span className="label num meta">
                <bdi>
                  {n(totals.count)} {t.invoiceCount}
                </bdi>
                <bdi>{durationPhrase(totals.worked, job.lang)}</bdi>
                {totals.money.map(({ currency, total }) => (
                  <bdi key={currency}>{amount(total, currency, job.lang)}</bdi>
                ))}
              </span>
            </div>

            <ul className="invoice-list">
              {newest.map((i) => (
                <InvoiceRow
                  key={i.id}
                  t={t}
                  lang={job.lang}
                  invoice={i}
                  selected={i.id === invoice?.id}
                  onPick={() => setPicked(i.id)}
                />
              ))}
            </ul>
          </section>

          {invoice && <InvoiceDetail t={t} lang={job.lang} invoice={invoice} />}
        </div>
      )}
    </main>
  );
}
