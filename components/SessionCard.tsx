"use client";
import { durationPhrase, jalaliDate, timeOfDay, toman } from "@/lib/format";
import type { Lang, Strings } from "@/lib/i18n";
import { activeMs, pausedMs, type Session } from "@/lib/timer";

type Props = {
  t: Strings;
  lang: Lang;
  session: Session;
  /** absent for a session that is already paid */
  onMarkPaid?: () => void;
};

/** Row 1: start, end, and the Jalali date at the far end. Row 2: active
 *  and paused durations. Then a divider, the cost, and - while unpaid -
 *  the button that settles it. */
export default function SessionCard({ t, lang, session, onMarkPaid }: Props) {
  const active = activeMs(session, session.endedAt);
  const paused = pausedMs(session, session.endedAt);

  return (
    <article className="session">
      <div className="session-grid">
        <div className="session-cell">
          <span className="label">{t.startTime}</span>
          <span className="num">{timeOfDay(session.startedAt, lang)}</span>
        </div>
        <div className="session-cell">
          <span className="label">{t.endTime}</span>
          <span className="num">{timeOfDay(session.endedAt, lang)}</span>
        </div>
        <div className="session-date num">{jalaliDate(session.startedAt, lang)}</div>

        <div className="session-cell">
          <span className="label">{t.activeFor}</span>
          <span className="num">{durationPhrase(active, lang)}</span>
        </div>
        <div className="session-cell">
          <span className="label">{t.pausedFor}</span>
          <span className="num">{durationPhrase(paused, lang)}</span>
        </div>
        <div />
      </div>

      <div className="session-foot">
        <span className="label">{t.cost}</span>
        <div className="session-foot-end">
          {onMarkPaid && (
            <button className="link-button" onClick={onMarkPaid}>
              {t.markPaid}
            </button>
          )}
          <strong className="num">{toman(session.cost, lang)}</strong>
        </div>
      </div>
    </article>
  );
}
