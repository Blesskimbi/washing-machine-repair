"use client";
import { useState } from "react";
import { amount } from "@/lib/bill";
import { dayDate, durationPhrase, timeOfDay } from "@/lib/billing";
import type { ServiceLang, ServiceStrings } from "@/lib/serviceText";
import {
  durationClock,
  pausedMs,
  shownOrder,
  type Order,
  type SavedSession,
} from "@/lib/serviceTimer";
import Sheet from "./Sheet";

type Props = {
  t: ServiceStrings;
  lang: ServiceLang;
  orders: Order[];
  onMarkPaid: (sessionId: string) => void;
  onClose: () => void;
};

type Tab = "unpaid" | "paid";

/** The timer's history, laid out as the design has it: the paid filter
 *  above, the order it belongs to, a summary of the work, then one card
 *  per session - start and end on one line, active and paused under it,
 *  the date alongside, and the cost on its own row at the foot.
 *
 *  The summary follows the selected tab, so the totals always describe
 *  the list underneath them. */
export default function TimerHistory({ t, lang, orders, onMarkPaid, onClose }: Props) {
  const [tab, setTab] = useState<Tab>("unpaid");

  const order = shownOrder(orders);
  const sessions = (order?.sessions ?? []).filter((s) => s.paid === (tab === "paid"));

  const totalActive = sessions.reduce((sum, s) => sum + s.worked, 0);
  const totalCost = sessions.reduce((sum, s) => sum + s.earned, 0);
  const currency = sessions[0]?.currency ?? order?.sessions[0]?.currency ?? "IRR";

  return (
    <Sheet label={t.historyTitle} onClose={onClose}>
      <div className="th" dir={t.dir}>
        {/* Unpaid first, then Paid, in both directions */}
        <div className="th-tabs" dir="ltr" role="group" aria-label={t.summary}>
          <button
            className={tab === "unpaid" ? "on" : ""}
            aria-pressed={tab === "unpaid"}
            onClick={() => setTab("unpaid")}
          >
            {t.unpaid}
          </button>
          <button
            className={tab === "paid" ? "on" : ""}
            aria-pressed={tab === "paid"}
            onClick={() => setTab("paid")}
          >
            {t.paid}
          </button>
        </div>

        <header className="th-head">
          <h2 className="th-title">{t.historyTitle}</h2>
          <p className="th-sub">
            {t.historySub}
            {order && (
              <>
                {" · "}
                {t.orderWord} <span className="num">#{order.id}</span>
              </>
            )}
          </p>
        </header>

        {!order ? (
          <p className="empty">{t.historyEmpty}</p>
        ) : (
          <>
            <section className="th-summary">
              <h3 className="th-section">{t.summary}</h3>
              <div className="th-figures">
                <div>
                  <span className="th-label">{t.totalActive}</span>
                  <strong className="num">{durationPhrase(totalActive, lang)}</strong>
                </div>
                <div>
                  <span className="th-label">{t.totalCost}</span>
                  <strong className="num">{amount(totalCost, currency, lang)}</strong>
                </div>
              </div>
            </section>

            {!sessions.length ? (
              <p className="empty">{tab === "paid" ? t.emptyPaid : t.emptyUnpaid}</p>
            ) : (
              <ul className="th-list">
                {[...sessions].reverse().map((s) => (
                  <SessionCard
                    key={s.id}
                    t={t}
                    lang={lang}
                    session={s}
                    onMarkPaid={s.paid ? undefined : () => onMarkPaid(s.id)}
                  />
                ))}
              </ul>
            )}
          </>
        )}
      </div>
    </Sheet>
  );
}

function SessionCard({
  t,
  lang,
  session,
  onMarkPaid,
}: {
  t: ServiceStrings;
  lang: ServiceLang;
  session: SavedSession;
  onMarkPaid?: () => void;
}) {
  return (
    <li className="th-card">
      {/* three columns: two label-and-value pairs, then the date */}
      <div className="th-grid">
        <div className="th-cell">
          <span className="th-label">{t.startTime}</span>
          <span className="num">{timeOfDay(session.startedAt, lang)}</span>
        </div>
        <div className="th-cell">
          <span className="th-label">{t.endTime}</span>
          <span className="num">{timeOfDay(session.endedAt, lang)}</span>
        </div>
        <div className="th-date num">{dayDate(session.endedAt, lang)}</div>

        <div className="th-cell">
          <span className="th-label">{t.activeFor}</span>
          <span className="num">{durationClock(session.worked, lang)}</span>
        </div>
        <div className="th-cell">
          <span className="th-label">{t.pausedFor}</span>
          <span className="num">{durationClock(pausedMs(session), lang)}</span>
        </div>
        <div />
      </div>

      <div className="th-foot">
        <span className="th-label">{t.cost}</span>
        <span className="th-foot-end">
          {onMarkPaid && (
            <button className="th-pay" onClick={onMarkPaid}>
              {t.markPaid}
            </button>
          )}
          <strong className="num">{amount(session.earned, session.currency, lang)}</strong>
        </span>
      </div>
    </li>
  );
}
