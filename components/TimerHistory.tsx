"use client";
import { useState } from "react";
import { amount } from "@/lib/bill";
import { dayDate, durationPhrase, timeOfDay } from "@/lib/billing";
import type { ServiceLang, ServiceStrings } from "@/lib/serviceText";
import {
  UNIT_MS,
  durationClock,
  unitPrice,
  type SavedSession,
} from "@/lib/serviceTimer";
import Sheet from "./Sheet";
import { Chevron, Close } from "./icons";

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
  const [picked, setPicked] = useState<string | null>(null);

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
          {/* Paid first, then Unpaid, in English as drawn */}
          <div className="th-tabs" dir="ltr" role="group" aria-label={t.historyTitle}>
            <button
              className={tab === "paid" ? "on" : ""}
              aria-pressed={tab === "paid"}
              onClick={() => setTab("paid")}
            >
              Paid
            </button>
            <button
              className={tab === "unpaid" ? "on" : ""}
              aria-pressed={tab === "unpaid"}
              onClick={() => setTab("unpaid")}
            >
              Unpaid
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
              <SessionCard
                key={s.id}
                t={t}
                lang={lang}
                session={s}
                open={s.id === picked}
                onToggle={() => setPicked(s.id === picked ? null : s.id)}
              />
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
  open,
  onToggle,
}: {
  t: ServiceStrings;
  lang: ServiceLang;
  session: SavedSession;
  open: boolean;
  onToggle: () => void;
}) {
  const at = (ms: number | undefined) => (ms ? timeOfDay(ms, lang) : DASH);
  const span = (ms: number | undefined) =>
    ms === undefined || ms === null ? DASH : durationClock(ms, lang);

  return (
    <li className="th-card">
      <button className="th-open" onClick={onToggle} aria-expanded={open}>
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
          <span className="th-foot-end">
            <strong className="num">
              {session.earned === undefined
                ? DASH
                : amount(session.earned, session.currency, lang)}
            </strong>
            {/* the card opens; without this nothing says so */}
            <span className="th-caret">
              <Chevron size={16} />
            </span>
          </span>
        </div>
      </button>

      {open && (
        <div className="th-detail">
          <SessionBill t={t} lang={lang} session={session} />
        </div>
      )}
    </li>
  );
}

/** How the session's amount was reached.
 *
 *  A session stores its totals and the pricing it billed at, but not the
 *  stretches of work inside it, so this explains the money rather than the
 *  clock: the rate as quoted, what one billing unit costs, how many units
 *  completed, and the work left over that no unit has charged for yet.
 *  Every figure comes from the session itself; anything a session saved by
 *  an older build is missing shows a dash instead of a guess. */
function SessionBill({
  t,
  lang,
  session,
}: {
  t: ServiceStrings;
  lang: ServiceLang;
  session: SavedSession;
}) {
  const { rate, ratePer, billingUnit, currency, units, worked, earned } = session;
  const num = (n: number) => n.toLocaleString(lang === "fa" ? "fa-IR" : "en-US");

  // the price of one unit only means anything with the whole quote behind it
  const priced = rate !== undefined && ratePer !== undefined && billingUnit !== undefined;

  // work that has not completed a billing unit, so nothing has charged for it
  const spare =
    billingUnit !== undefined && units !== undefined && worked !== undefined
      ? worked - units * UNIT_MS[billingUnit]
      : 0;

  return (
    <section className="card detail">
      <div className="eyebrow detail-head">{t.breakdown}</div>

      <dl className="rows rows-tight">
        <div className="rows-line">
          <dt>{ratePer ? t.ratePer[ratePer] : t.earned}</dt>
          <dd className="num">
            {rate === undefined ? DASH : amount(rate, currency, lang)}
          </dd>
        </div>
        <div className="rows-line">
          <dt>{t.unitLabel}</dt>
          <dd className="num">{billingUnit ? t.unitEvery[billingUnit] : DASH}</dd>
        </div>
        <div className="rows-line">
          <dt>{t.unitPrice}</dt>
          <dd className="num">
            {priced
              ? amount(unitPrice({ rate, ratePer, billingUnit, currency }), currency, lang)
              : DASH}
          </dd>
        </div>
        <div className="rows-line">
          <dt>{billingUnit ? t.billed[billingUnit] : t.worked}</dt>
          <dd className="num">{units === undefined ? DASH : num(units)}</dd>
        </div>
        {spare > 0 && (
          <div className="rows-line">
            <dt>{t.notCharged}</dt>
            <dd className="num">{durationClock(spare, lang)}</dd>
          </div>
        )}
      </dl>

      <div className="receipt-total">
        <span className="label">{t.total}</span>
        <strong className="num">
          {earned === undefined ? DASH : amount(earned, currency, lang)}
        </strong>
      </div>
    </section>
  );
}
