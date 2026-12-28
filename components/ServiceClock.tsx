"use client";
import { useEffect, useState } from "react";
import { amount } from "@/lib/bill";
import { durationPhrase, dayDate } from "@/lib/billing";
import {
  dialProgress,
  dialSeconds,
  end,
  hasStarted,
  idleClock,
  isRunning,
  pause,
  readout,
  restart,
  start,
  toSession,
  workedMs,
  type ClockState,
  type Pricing,
  type SavedSession,
  type Unit,
} from "@/lib/serviceTimer";
import ConfirmSheet from "./ConfirmSheet";
import ServiceDial from "./ServiceDial";
import Sheet from "./Sheet";
import { useTheme } from "./useTheme";
import { History, Pause, Play, Restart, Stop } from "./icons";

const KEY = "hwServiceTimer.v1";

/** Persian, as the design has it. A service passes its own words in if it
 *  needs to; these are the defaults the attached design shows. */
const FA = {
  ratePer: { hour: "نرخ ساعتی", minute: "نرخ دقیقه‌ای", second: "نرخ ثانیه‌ای" },
  unitLabel: "واحد محاسبه",
  unitEvery: { hour: "هر ساعت", minute: "هر دقیقه", second: "هر ثانیه" },
  history: "History",
  restart: "Restart",
  endLabel: "End",
  pause: "Pause",
  resume: "Resume",
  start: "Start",
  sec: "SEC",
  historyTitle: "نوبت‌های ذخیره‌شده",
  historyEmpty: "هنوز نوبتی ذخیره نشده است.",
  close: "بستن",
  cancel: "انصراف",
  restartTitle: "شروع دوباره؟",
  restartBody: "زمان این نوبت پاک می‌شود و از صفر شروع می‌شود.",
  restartYes: "پاک کن و شروع کن",
  endTitle: "پایان نوبت؟",
  endBody: "زمان متوقف می‌شود و این نوبت ذخیره می‌شود.",
  endYes: "پایان و ذخیره",
  earned: "مبلغ",
  worked: "مدت کارکرد",
};

type Props = Partial<Pricing> & { lang?: "fa" | "en" };

/** The timer screen from the design: a dial, the rate and the billing
 *  unit beneath it, and four controls along the bottom. Nothing else.
 *
 *  The rate travels with the period it was quoted in, so an hourly rate
 *  billed by the minute charges a sixtieth of it a minute - see
 *  lib/serviceTimer.ts. */
export default function ServiceClock({
  rate = 500_000,
  ratePer = "hour",
  billingUnit = "minute",
  currency = "IRR",
  lang = "fa",
}: Props) {
  const pricing: Pricing = { rate, ratePer, billingUnit, currency };

  // The design has no theme control, but the page still has to honour the
  // choice made elsewhere in the app. useTheme stamps data-theme on mount
  // and otherwise leaves the system preference alone.
  useTheme();

  const [clock, setClock] = useState<ClockState>(idleClock);
  const [sessions, setSessions] = useState<SavedSession[]>([]);
  const [now, setNow] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const [panel, setPanel] = useState(false);
  const [ask, setAsk] = useState<"restart" | "end" | null>(null);

  // Restore after mount, so the server and the first client paint agree.
  useEffect(() => {
    try {
      const saved = localStorage.getItem(KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as {
          clock?: ClockState;
          sessions?: SavedSession[];
        };
        if (Array.isArray(parsed?.clock?.stretches)) setClock(parsed.clock);
        if (Array.isArray(parsed?.sessions)) setSessions(parsed.sessions);
      }
    } catch {}
    setNow(Date.now());
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(KEY, JSON.stringify({ clock, sessions }));
    } catch {}
  }, [clock, sessions, loaded]);

  const running = isRunning(clock);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(id);
  }, [running]);

  const worked = workedMs(clock, now);

  const toggle = () => {
    const at = Date.now();
    setNow(at);
    setClock((c) => (isRunning(c) ? pause(c, at) : start(c, at)));
  };

  const doRestart = () => {
    setClock(restart());
    setNow(Date.now());
    setAsk(null);
  };

  const doEnd = () => {
    const at = Date.now();
    setSessions((s) => [...s, toSession(clock, pricing, at)]);
    setClock((c) => end(c, at));
    setAsk(null);
  };

  const n = (v: number) => v.toLocaleString(lang === "fa" ? "fa-IR" : "en-US");
  const label = (u: Unit) => FA.ratePer[u];

  return (
    <main className="svc-stage">
      <div className="svc-centre">
        <ServiceDial
          progress={dialProgress(worked)}
          caption={`${n(dialSeconds(worked))} ${FA.sec}`}
          readout={readout(worked, lang)}
          running={running}
        />

        {/* The rate on the reading side, the billing unit opposite, as the
            design lays them out. They say different things: the first is
            what the work is priced at, the second is how often that price
            is applied. */}
        <dl className="svc-stats">
          <div>
            <dt>{label(ratePer)}</dt>
            <dd className="num">{amount(rate, currency, lang)}</dd>
          </div>
          <div>
            <dt>{FA.unitLabel}</dt>
            <dd>{FA.unitEvery[billingUnit]}</dd>
          </div>
        </dl>
      </div>

      <nav className="svc-bar" dir="ltr" aria-label={FA.historyTitle}>
        <div className="svc-bar-inner">
          <button className="svc-action" onClick={() => setPanel(true)}>
            <History size={16} />
            {FA.history}
          </button>

          <button
            className="svc-action"
            disabled={!hasStarted(clock)}
            onClick={() => setAsk("restart")}
          >
            <Restart size={16} />
            {FA.restart}
          </button>

          <button
            className="svc-action"
            disabled={!hasStarted(clock) || !!clock.endedAt}
            onClick={() => setAsk("end")}
          >
            <Stop size={16} />
            {FA.endLabel}
          </button>

          <button className="svc-action svc-primary" disabled={!!clock.endedAt} onClick={toggle}>
            {running ? <Pause size={16} /> : <Play size={16} />}
            {running ? FA.pause : hasStarted(clock) ? FA.resume : FA.start}
          </button>
        </div>
      </nav>

      {panel && (
        <Sheet label={FA.historyTitle} onClose={() => setPanel(false)}>
          <h2>{FA.historyTitle}</h2>

          {!sessions.length ? (
            <p className="empty">{FA.historyEmpty}</p>
          ) : (
            <ul className="svc-sessions">
              {[...sessions].reverse().map((s) => (
                <li key={s.id} className="svc-session">
                  <div className="svc-session-row">
                    <span className="num">{dayDate(s.endedAt, lang)}</span>
                    <strong className="num">{amount(s.earned, s.currency, lang)}</strong>
                  </div>
                  <div className="svc-session-row svc-session-sub">
                    <span>{FA.worked}</span>
                    <span className="num">{durationPhrase(s.worked, lang)}</span>
                  </div>
                </li>
              ))}
            </ul>
          )}

          <div className="actions" style={{ marginTop: 16 }}>
            <button className="ghost" data-autofocus onClick={() => setPanel(false)}>
              {FA.close}
            </button>
          </div>
        </Sheet>
      )}

      {ask === "restart" && (
        <ConfirmSheet
          title={FA.restartTitle}
          body={FA.restartBody}
          confirm={FA.restartYes}
          cancel={FA.cancel}
          onConfirm={doRestart}
          onCancel={() => setAsk(null)}
        />
      )}

      {ask === "end" && (
        <ConfirmSheet
          title={FA.endTitle}
          body={FA.endBody}
          figure={{ label: FA.earned, value: amount(earnedNow(), currency, lang) }}
          confirm={FA.endYes}
          cancel={FA.cancel}
          onConfirm={doEnd}
          onCancel={() => setAsk(null)}
        />
      )}
    </main>
  );

  function earnedNow() {
    return toSession(clock, pricing, Date.now()).earned;
  }
}
