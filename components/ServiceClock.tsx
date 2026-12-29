"use client";
import { useEffect, useState } from "react";
import { amount } from "@/lib/bill";
import { durationPhrase, dayDate } from "@/lib/billing";
import { currencyFor, type Currency } from "@/lib/job";
import { serviceText, type ServiceLang } from "@/lib/serviceText";
import {
  billedUnits,
  dialProgress,
  earned,
  end,
  hasStarted,
  idleClock,
  isRunning,
  pause,
  readout,
  bump,
  restart,
  start,
  toSession,
  workedMs,
  type ClockState,
  type Pricing,
  type SavedSession,
} from "@/lib/serviceTimer";
import ConfirmSheet from "./ConfirmSheet";
import ServiceDial from "./ServiceDial";
import Sheet from "./Sheet";
import { History, Pause, Play, Restart, Stop } from "./icons";
import { useTheme } from "./useTheme";

// The stored shape gained the session's currency, so a store written by
// the earlier build is ignored rather than read as if it had one.
const KEY = "hwServiceTimer.v2";
const LANG_KEY = "hwServiceLang";

/** Each currency keeps its own figure. Nothing is ever converted between
 *  them and no exchange rate exists anywhere here: Persian bills 500,000
 *  an hour in toman, English bills $20 an hour, and a toman amount is
 *  never relabelled as dollars. */
export type Rates = Record<Currency, number>;

const DEFAULT_RATES: Rates = { IRR: 500_000, USD: 20 };

type Props = {
  rates?: Rates;
  ratePer?: Pricing["ratePer"];
  billingUnit?: Pricing["billingUnit"];
  lang?: ServiceLang;
};

/** The timer screen: a dial, the rate and the billing unit beneath it,
 *  and four controls along the bottom. Nothing else.
 *
 *  The rate travels with the period it was quoted in, and that is kept
 *  apart from how often it is charged - see lib/serviceTimer.ts. */
export default function ServiceClock({
  rates = DEFAULT_RATES,
  ratePer = "hour",
  billingUnit = "minute",
  lang: initialLang = "fa",
}: Props) {
  // The design has no theme control, but the page still honours the
  // choice made elsewhere in the app; useTheme applies it on mount.
  useTheme();

  const [lang, setLang] = useState<ServiceLang>(initialLang);
  const [clock, setClock] = useState<ClockState>(idleClock);
  const [sessions, setSessions] = useState<SavedSession[]>([]);
  const [now, setNow] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const [panel, setPanel] = useState(false);
  const [ask, setAsk] = useState<"restart" | "end" | null>(null);

  const t = serviceText[lang];

  // The currency follows the language, always: English prices in dollars
  // and Persian in toman, live, even mid-session. Each currency keeps its
  // own rate and nothing is converted between them - a saved session
  // still records the one it was actually earned in.
  const currency = currencyFor(lang);
  const rate = rates[currency];
  const pricing: Pricing = { rate, ratePer, billingUnit, currency };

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
      const savedLang = localStorage.getItem(LANG_KEY);
      if (savedLang === "fa" || savedLang === "en") setLang(savedLang);
    } catch {}
    setNow(Date.now());
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(KEY, JSON.stringify({ clock, sessions }));
      localStorage.setItem(LANG_KEY, lang);
    } catch {}
  }, [clock, sessions, lang, loaded]);

  const running = isRunning(clock);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(id);
  }, [running]);

  const worked = workedMs(clock, now);

  // What the work has come to so far, live. Charged by completed billing
  // units, so it holds at zero until the first unit closes and then steps
  // up - the line under the clock says which it is.
  const units = billedUnits(worked, billingUnit);
  const price = amount(earned(worked, pricing), currency, lang);
  const unitsNote = units
    ? `${units.toLocaleString(lang === "fa" ? "fa-IR" : "en-US")} ${t.billed[billingUnit]}`
    : t.notYet[billingUnit];

  const toggle = () => {
    const at = Date.now();
    setNow(at);
    setClock((c) => (isRunning(c) ? pause(c, at) : start(c, at, currency)));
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

  const earnedNow = () => toSession(clock, pricing, Date.now()).earned;

  /** Demo only: slides the clock back so the worked time jumps forward,
   *  which is how a quarter-turn and its price can be seen without
   *  sitting through fifteen real minutes. */
  const addFifteen = () => {
    setClock((c) => bump(c, 15 * 60_000));
    setNow(Date.now());
  };

  return (
    /* The screen carries its own direction, so the toggle turns the whole
       layout round rather than inheriting the rest of the app's. */
    <main className="svc-stage" dir={t.dir} lang={lang}>
      <header className="svc-top">
        <button
          className="svc-lang"
          onClick={() => setLang((l) => (l === "fa" ? "en" : "fa"))}
          aria-label={t.langLabel}
        >
          {t.toEnglish}
        </button>
      </header>

      <div className="svc-centre">
        <ServiceDial
          progress={dialProgress(worked)}
          price={price}
          readout={readout(worked)}
          note={unitsNote}
          running={running}
        />

        {/* The rate on the reading side, the billing unit opposite. They
            say different things: the first is what the work is priced at,
            the second is how often that price is applied. */}
        <dl className="svc-stats">
          <div>
            <dt>{t.ratePer[ratePer]}</dt>
            <dd className="num">{amount(rate, currency, lang)}</dd>
          </div>
          <div>
            <dt>{t.unitLabel}</dt>
            <dd>{t.unitEvery[billingUnit]}</dd>
          </div>
        </dl>

        {hasStarted(clock) && (
          <button className="svc-demo" onClick={addFifteen}>
            {t.demoAdd}
          </button>
        )}
      </div>

      {/* History, Restart, End, Pause - that order in both languages, so
          the primary control keeps the same place under the thumb. */}
      <nav className="svc-bar" dir="ltr" aria-label={t.historyTitle}>
        <div className="svc-bar-inner">
          <button className="svc-action" onClick={() => setPanel(true)}>
            <History size={16} />
            {t.history}
          </button>

          <button
            className="svc-action"
            disabled={!hasStarted(clock)}
            onClick={() => setAsk("restart")}
          >
            <Restart size={16} />
            {t.restart}
          </button>

          <button
            className="svc-action"
            disabled={!hasStarted(clock) || !!clock.endedAt}
            onClick={() => setAsk("end")}
          >
            <Stop size={16} />
            {t.end}
          </button>

          <button
            className="svc-action svc-primary"
            disabled={!!clock.endedAt}
            onClick={toggle}
          >
            {running ? <Pause size={16} /> : <Play size={16} />}
            {running ? t.pause : hasStarted(clock) ? t.resume : t.start}
          </button>
        </div>
      </nav>

      {panel && (
        <Sheet label={t.historyTitle} onClose={() => setPanel(false)}>
          <div dir={t.dir}>
            <h2>{t.historyTitle}</h2>

            {!sessions.length ? (
              <p className="empty">{t.historyEmpty}</p>
            ) : (
              <ul className="svc-sessions">
                {[...sessions].reverse().map((s) => (
                  <li key={s.id} className="svc-session">
                    <div className="svc-session-row">
                      <span className="num">{dayDate(s.endedAt, lang)}</span>
                      <strong className="num">
                        {amount(s.earned, s.currency, lang)}
                      </strong>
                    </div>
                    <div className="svc-session-row svc-session-sub">
                      <span>{t.worked}</span>
                      <span className="num">{durationPhrase(s.worked, lang)}</span>
                    </div>
                  </li>
                ))}
              </ul>
            )}

            <div className="actions" style={{ marginTop: 16 }}>
              <button className="ghost" data-autofocus onClick={() => setPanel(false)}>
                {t.close}
              </button>
            </div>
          </div>
        </Sheet>
      )}

      {ask === "restart" && (
        <ConfirmSheet
          title={t.restartTitle}
          body={t.restartBody}
          confirm={t.restartYes}
          cancel={t.cancel}
          onConfirm={doRestart}
          onCancel={() => setAsk(null)}
        />
      )}

      {ask === "end" && (
        <ConfirmSheet
          title={t.endTitle}
          body={t.endBody}
          figure={{ label: t.earned, value: amount(earnedNow(), currency, lang) }}
          confirm={t.endYes}
          cancel={t.cancel}
          onConfirm={doEnd}
          onCancel={() => setAsk(null)}
        />
      )}
    </main>
  );
}
