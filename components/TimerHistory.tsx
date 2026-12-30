"use client";
import { useState } from "react";
import { amount } from "@/lib/bill";
import { dayDate, durationPhrase, timeOfDay } from "@/lib/billing";
import type { ServiceLang, ServiceStrings } from "@/lib/serviceText";
import { durationClock, type SavedSession } from "@/lib/serviceTimer";
import Sheet from "./Sheet";
import { Close } from "./icons";

type Props = {
  t: ServiceStrings;
  lang: ServiceLang;
  sessions: SavedSession[];
  /** shown beside the title; the order these sessions belong to */
  orderNo: string;
  onClose: () => void;
};

type Tab = "unpaid" | "paid";

/** A dash wherever a session saved by an older build has nothing to show. */
const DASH = "—";

/** The timer's history.
 *
 *  Unpaid and Paid stay in English, as the design draws them; everything
 *  else follows the language. The totals follow the selected tab, so they
 *  always describe the list underneath them. */
export default function TimerHistory({ t, lang, sessions, orderNo, onClose }: Props) {
  const [tab, setTab] = useState<Tab>("unpaid");

  const shown = [...sessions]
    .reverse()
    .filter((s) => (s.paid ?? false) === (tab === "paid"));

  const totalActive = shown.reduce((sum, s) => sum + (s.worked ?? 0), 0);
  const totalCost = shown.reduce((sum, s) => sum + (s.earned ?? 0), 0);
  const currency = shown[0]?.currency ?? sessions[0]?.currency ?? "IRR";

  return (
    <Sheet label={t.historyTitle} onClose={onClose}>
      <div className="th" dir="rtl">
        <div className="th-bar">
          {/* Unpaid left, Paid right, in English as drawn */}
          <div className="th-tabs" dir="ltr" role="group" aria-label={t.historyTitle}>
            <button
              className={tab === "unpaid" ? "on" : ""}
              aria-pressed={tab === "unpaid"}
              onClick={() => setTab("unpaid")}
            >
              Unpaid
            </button>
            <button
              className={tab === "paid" ? "on" : ""}
              aria-pressed={tab === "paid"}
              onClick={() => setTab("paid")}
            >
              Paid
            </button>
          </div>

          <button className="th-close" onClick={onClose} aria-label={t.close}>
            <Close size={17} />
          </button>
        </div>

        <header className="th-head">
          <h2 className="th-title">{t.historyTitle}</h2>
          <p className="th-sub">
            Timer History · {t.orderWord} <span className="num">#{orderNo}</span>
          </p>
        </header>

        <section className="th-summary">
          <h3 className="th-section">{t.summary}</h3>
          <div className="th-figures">
            <div>
              <span className="th-label">{t.totalActive}</span>
              <strong className="num">
                {shown.length ? durationPhrase(totalActive, lang) : DASH}
              </strong>
            </div>
            <div>
              <span className="th-label">{t.totalCost}</span>
              <strong className="num">
                {shown.length ? amount(totalCost, currency, lang) : DASH}
              </strong>
            </div>
          </div>
        </section>

        {!shown.length ? (
          <p className="empty">{tab === "paid" ? t.emptyPaid : t.emptyUnpaid}</p>
        ) : (
          <ul className="th-list">
            {shown.map((s) => (
              <SessionCard key={s.id} t={t} lang={lang} session={s} />
            ))}
          </ul>
        )}
      </div>
    </Sheet>
  );
}

function SessionCard({
  t,
  lang,
  session,
}: {
  t: ServiceStrings;
  lang: ServiceLang;
  session: SavedSession;
}) {
  const at = (ms: number | undefined) => (ms ? timeOfDay(ms, lang) : DASH);
  const span = (ms: number | undefined) =>
    ms === undefined || ms === null ? DASH : durationClock(ms, lang);

  return (
    <li className="th-card">
      {/* right column start/active, middle column end/paused, date top left */}
      <div className="th-grid">
        <div className="th-cell">
          <span className="th-label">{t.startTime}</span>
          <span className="num">{at(session.startedAt)}</span>
        </div>
        <div className="th-cell">
          <span className="th-label">{t.endTime}</span>
          <span className="num">{at(session.endedAt)}</span>
        </div>
        <div className="th-date num">
          {session.endedAt ? dayDate(session.endedAt, lang) : DASH}
        </div>

        <div className="th-cell">
          <span className="th-label">{t.activeFor}</span>
          <span className="num">{span(session.worked)}</span>
        </div>
        <div className="th-cell">
          <span className="th-label">{t.pausedFor}</span>
          <span className="num">{span(session.paused)}</span>
        </div>
        <div />
      </div>

      <div className="th-foot">
        <span className="th-label">{t.cost}</span>
        <strong className="num">
          {session.earned === undefined
            ? DASH
            : amount(session.earned, session.currency, lang)}
        </strong>
      </div>
    </li>
  );
}
