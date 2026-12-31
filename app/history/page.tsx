"use client";
import { useState } from "react";
import Link from "next/link";
import { amount } from "@/lib/bill";
import { dayDate, durationPhrase, timeOfDay } from "@/lib/billing";
import { text, type Lang, type Strings } from "@/lib/i18n";
import { pausedMs, type PastInvoice } from "@/lib/history";
import { durationClock } from "@/lib/serviceTimer";
import InvoiceDetail from "@/components/InvoiceDetail";
import { useJob } from "@/components/JobProvider";
import { Back, Chevron, Moon, Sun } from "@/components/icons";
import { useTheme } from "@/components/useTheme";

type Tab = "unpaid" | "paid";

/** The washing machine's invoice history, laid out the way the timer's
 *  history is: the paid filter above, a summary of the work, then a card
 *  per invoice - start and end on one line, active and paused under it,
 *  the date alongside and the cost at the foot.
 *
 *  An invoice is filed when the work finishes, so it sits under Unpaid
 *  until the customer settles it. Opening a card still shows the full
 *  invoice underneath, with its numbers and bill lines. */
export default function HistoryPage() {
  const { job, history, loaded } = useJob();
  const { theme, toggle: toggleTheme } = useTheme();
  const t = text[job.lang];

  const [tab, setTab] = useState<Tab>("unpaid");
  const [picked, setPicked] = useState<string | null>(null);

  const shown = [...history].reverse().filter((i) => i.paid === (tab === "paid"));
  const open = shown.find((i) => i.id === picked) ?? null;

  // the summary follows the tab, so the totals describe the list below
  const totalActive = shown.reduce((sum, i) => sum + i.worked, 0);
  const money = new Map<string, number>();
  for (const i of shown) money.set(i.currency, (money.get(i.currency) ?? 0) + i.bill.total);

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

      <div className="th th-page">
        <div className="th-tabs" dir="ltr" role="group" aria-label={t.summaryTitle}>
          <button
            className={tab === "unpaid" ? "on" : ""}
            aria-pressed={tab === "unpaid"}
            onClick={() => setTab("unpaid")}
          >
            {t.unpaidTab}
          </button>
          <button
            className={tab === "paid" ? "on" : ""}
            aria-pressed={tab === "paid"}
            onClick={() => setTab("paid")}
          >
            {t.paidTab}
          </button>
        </div>

        <header className="th-head">
          <h1 className="th-title">{t.historyTitle}</h1>
          <p className="th-sub">{t.historyLead}</p>
        </header>

        {!loaded ? null : !history.length ? (
          <p className="empty">{t.emptyHistory}</p>
        ) : (
          <>
            <section className="th-summary">
              <h2 className="th-section">{t.summaryTitle}</h2>
              <div className="th-figures">
                <div>
                  <span className="th-label">{t.totalActive}</span>
                  <strong className="num">{durationPhrase(totalActive, job.lang)}</strong>
                </div>
                <div>
                  <span className="th-label">{t.totalCost}</span>
                  <strong className="num meta">
                    {money.size
                      ? [...money].map(([c, v]) => (
                          <bdi key={c}>{amount(v, c as PastInvoice["currency"], job.lang)}</bdi>
                        ))
                      : amount(0, "IRR", job.lang)}
                  </strong>
                </div>
              </div>
            </section>

            {!shown.length ? (
              <p className="empty">{tab === "paid" ? t.emptyPaidInv : t.emptyUnpaidInv}</p>
            ) : (
              <ul className="th-list">
                {shown.map((invoice) => (
                  <InvoiceCard
                    key={invoice.id}
                    t={t}
                    lang={job.lang}
                    invoice={invoice}
                    open={invoice.id === open?.id}
                    onToggle={() => setPicked(invoice.id === picked ? null : invoice.id)}
                  />
                ))}
              </ul>
            )}
          </>
        )}
      </div>
    </main>
  );
}

function InvoiceCard({
  t,
  lang,
  invoice,
  open,
  onToggle,
}: {
  t: Strings;
  lang: Lang;
  invoice: PastInvoice;
  open: boolean;
  onToggle: () => void;
}) {
  const ended = invoice.segments.at(-1)?.endedAt || invoice.startedAt;

  return (
    <li className="th-card">
      <button className="th-open" onClick={onToggle} aria-expanded={open}>
        <div className="th-grid">
          <div className="th-cell">
            <span className="th-label">{t.startTime}</span>
            <span className="num">{timeOfDay(invoice.startedAt, lang)}</span>
          </div>
          <div className="th-cell">
            <span className="th-label">{t.endTime}</span>
            <span className="num">{timeOfDay(ended, lang)}</span>
          </div>
          <div className="th-date num">{dayDate(ended, lang)}</div>

          <div className="th-cell">
            <span className="th-label">{t.activeFor}</span>
            <span className="num">{durationClock(invoice.worked, lang)}</span>
          </div>
          <div className="th-cell">
            <span className="th-label">{t.pausedFor}</span>
            <span className="num">{durationClock(pausedMs(invoice.segments), lang)}</span>
          </div>
          <div />
        </div>

        <div className="th-foot">
          <span className="th-label">
            {t.cost}
            {invoice.demo && <span className="tag demo-tag">{t.demoInvoice}</span>}
          </span>
          <span className="th-foot-end">
            <span className="num th-id">{invoice.id}</span>
            <strong className="num">
              {amount(invoice.bill.total, invoice.currency, lang)}
            </strong>
            {/* the card opens; without this nothing says so */}
            <span className="th-caret">
              <Chevron size={16} />
            </span>
          </span>
        </div>
      </button>

      {/* the full invoice, with its numbers and bill lines, on request */}
      {open && (
        <div className="th-detail">
          <InvoiceDetail t={t} lang={lang} invoice={invoice} />
        </div>
      )}
    </li>
  );
}
