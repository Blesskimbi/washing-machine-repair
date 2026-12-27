"use client";
import { useState } from "react";
import { durationPhrase, toman } from "@/lib/format";
import { text } from "@/lib/i18n";
import { activeMs, shownInvoice, type Session } from "@/lib/timer";
import ConfirmSheet from "./ConfirmSheet";
import InvoiceList from "./InvoiceList";
import SessionCard from "./SessionCard";
import Sheet from "./Sheet";
import { useTimer } from "./TimerProvider";
import { Close } from "./icons";

type Tab = "unpaid" | "paid";

export default function HistoryModal({ onClose }: { onClose: () => void }) {
  const timer = useTimer();
  const { lang, invoices } = timer.state;
  const t = text[lang];

  const [tab, setTab] = useState<Tab>("unpaid");
  const [listing, setListing] = useState(false);
  const [picked, setPicked] = useState<string | null>(null);
  const [asking, setAsking] = useState<Session | null>(null);

  const invoice = picked
    ? (invoices.find((i) => i.id === picked) ?? null)
    : shownInvoice(timer.state);

  const sessions = (invoice?.sessions ?? []).filter((s) => s.paid === (tab === "paid"));

  // The summary follows the selected tab, so the totals always describe
  // the list underneath them.
  const totalActive = sessions.reduce((sum, s) => sum + activeMs(s, s.endedAt), 0);
  const totalCost = sessions.reduce((sum, s) => sum + s.cost, 0);

  /** Warn when this payment also closes the invoice. */
  const lastUnpaid =
    !!asking && (invoice?.sessions.filter((s) => !s.paid).length ?? 0) === 1;

  return (
    <Sheet label={t.historyTitle} onClose={onClose}>
      <div className="modal">
        <header className="modal-head">
          <div className="segmented" role="group" aria-label={t.summary}>
            <button
              className={tab === "unpaid" ? "on" : ""}
              onClick={() => setTab("unpaid")}
            >
              {t.unpaid}
            </button>
            <button className={tab === "paid" ? "on" : ""} onClick={() => setTab("paid")}>
              {t.paid}
            </button>
          </div>

          <button className="quiet quiet-icon" onClick={onClose} aria-label={t.close}>
            <Close />
          </button>
        </header>

        <h2>{listing ? t.pastInvoices : t.historyTitle}</h2>

        {listing ? (
          <>
            <p className="label">{t.pastInvoices}</p>
            <InvoiceList
              t={t}
              lang={lang}
              invoices={invoices}
              onPick={(id) => {
                setPicked(id);
                setListing(false);
              }}
            />
            <div className="actions" style={{ marginTop: 16 }}>
              <button className="ghost" onClick={() => setListing(false)}>
                {t.backToCurrent}
              </button>
            </div>
          </>
        ) : (
          <>
            <p className="label">
              {t.historySubtitle}{" "}
              {invoice ? (
                <button className="link-button num" onClick={() => setListing(true)}>
                  #{invoice.id}
                </button>
              ) : (
                "—"
              )}
            </p>

            {!invoice ? (
              <p className="empty">{t.emptyInvoices}</p>
            ) : (
              <>
                <section className="summary">
                  <div className="eyebrow">{t.summary}</div>
                  <div className="summary-grid">
                    <div>
                      <span className="label">{t.totalActive}</span>
                      <strong className="num">{durationPhrase(totalActive, lang)}</strong>
                    </div>
                    <div>
                      <span className="label">{t.totalCost}</span>
                      <strong className="num">{toman(totalCost, lang)}</strong>
                    </div>
                  </div>
                </section>

                {sessions.length ? (
                  <div className="sessions">
                    {sessions.map((s) => (
                      <SessionCard
                        key={s.id}
                        t={t}
                        lang={lang}
                        session={s}
                        onMarkPaid={s.paid ? undefined : () => setAsking(s)}
                      />
                    ))}
                  </div>
                ) : (
                  <p className="empty">{tab === "paid" ? t.emptyPaid : t.emptyUnpaid}</p>
                )}
              </>
            )}
          </>
        )}
      </div>

      {asking && (
        <ConfirmSheet
          title={t.confirmPaidTitle}
          body={`${t.confirmPaidBody}${lastUnpaid ? ` ${t.confirmPaidClosing}` : ""}`}
          figure={{ label: t.cost, value: toman(asking.cost, lang) }}
          confirm={t.confirmPaidYes}
          cancel={t.cancel}
          onConfirm={() => {
            timer.markPaid(asking.id);
            setAsking(null);
          }}
          onCancel={() => setAsking(null)}
        />
      )}
    </Sheet>
  );
}
