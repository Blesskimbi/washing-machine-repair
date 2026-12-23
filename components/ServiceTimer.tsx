"use client";
import { useState } from "react";
import { text } from "@/lib/i18n";
import { clockParts, cost, money, parseRate, timeOfDay } from "@/lib/billing";
import { useTimer } from "./useTimer";
import ConfirmSheet from "./ConfirmSheet";

const FIFTEEN_MINUTES = 15 * 60 * 1000;

const BADGE = {
  idle: "",
  run: "badge-run",
  paused: "badge-paused",
  done: "badge-done",
} as const;

function WashingMachine() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="4" y="2.5" width="16" height="19" rx="3.5" stroke="currentColor" strokeWidth="1.6" />
      <path d="M4 7.5h16" stroke="currentColor" strokeWidth="1.6" />
      <circle cx="12" cy="14.5" r="4.2" stroke="currentColor" strokeWidth="1.6" />
      <circle cx="7" cy="5" r="1" fill="currentColor" />
    </svg>
  );
}

export default function ServiceTimer() {
  const timer = useTimer();
  const { job, elapsed } = timer;
  const { lang, status } = job;
  const t = text[lang];

  const [ask, setAsk] = useState<null | { kind: "finish"; ms: number } | { kind: "reset" }>(null);

  const rate = parseRate(job.rate[lang]);
  const billed = cost(elapsed, rate);
  const { text: clockText, hasHours } = clockParts(elapsed, lang);
  const running = status === "run";
  const active = running || status === "paused";
  const done = status === "done";

  const askFinish = () => setAsk({ kind: "finish", ms: timer.elapsedNow() });

  return (
    <main>
      <header className="topbar">
        <div className="wordmark">HYWORK</div>
        <button
          className="pill"
          onClick={timer.toggleLang}
          disabled={active}
          aria-label={t.langLabel}
        >
          {t.lang}
        </button>
      </header>

      <section className="card row">
        <div className="job">
          <div className="job-icon">
            <WashingMachine />
          </div>
          <div style={{ minWidth: 0 }}>
            <div className="job-title">{t.job}</div>
            <div className="label">{t.who}</div>
          </div>
        </div>
        <span className={`badge ${BADGE[status]}`}>{t[status]}</span>
      </section>

      <section className="card">
        <div className="row" style={{ marginBottom: 10 }}>
          <label className="job-title" htmlFor="rate">
            {t.rate}
          </label>
          <span className="label">{t.unit}</span>
        </div>
        <div className="field" aria-disabled={status !== "idle"}>
          <input
            id="rate"
            className="num"
            inputMode="decimal"
            value={job.rate[lang]}
            disabled={status !== "idle"}
            onChange={(e) => timer.setRate(e.target.value)}
          />
          <span className="unit">{t.unitShort}</span>
        </div>
      </section>

      {done ? (
        <section className="card">
          <div className="job-title">{t.receipt}</div>
          <dl className="receipt-rows">
            <dt>{t.job}</dt>
            <dd>{t.who}</dd>
            <dt>{t.rate}</dt>
            <dd className="num">
              {money(rate, lang)}
              {t.perHour}
            </dd>
            <dt>{t.startedAt}</dt>
            <dd className="num">{timeOfDay(job.startedAt, lang)}</dd>
            <dt>{t.finishedAt}</dt>
            <dd className="num">{timeOfDay(job.finishedAt, lang)}</dd>
            <dt>{t.worked}</dt>
            <dd className="num">{clockText}</dd>
          </dl>
          <div className="receipt-total">
            <span>{t.final}</span>
            <strong className="num">{money(billed, lang)}</strong>
          </div>
        </section>
      ) : (
        <section className="card hero center">
          <div className="label">{t.elapsed}</div>
          <div className="clock num" role="timer" aria-live="off">
            {hasHours ? clockText : <><span className="off">{clockText.slice(0, 3)}</span>{clockText.slice(3)}</>}
          </div>

          <div className="cost" style={{ textAlign: "start" }}>
            <div className="label">{t.now}</div>
            <div className="cost-value num" aria-live="polite">
              {money(billed, lang)}
            </div>
            <div className="formula num">
              {money(rate, lang)}
              {t.perHour} × {clockText}
            </div>
          </div>

          {running && (
            <div className="tick" aria-hidden="true">
              <i style={{ width: `${((elapsed % 60000) / 60000) * 100}%` }} />
            </div>
          )}
        </section>
      )}

      <div className="actions">
        {done ? (
          <button className="primary" onClick={timer.reset}>
            {t.reset}
          </button>
        ) : (
          <>
            <button
              className="primary"
              onClick={running ? timer.pause : timer.start}
              disabled={!rate}
            >
              {running ? t.pause : status === "paused" ? t.resume : t.start}
            </button>
            <div className="pair">
              <button disabled={!active} onClick={askFinish}>
                {t.finish}
              </button>
              <button
                className="ghost"
                disabled={status === "idle"}
                onClick={() => setAsk({ kind: "reset" })}
              >
                {t.reset}
              </button>
            </div>
          </>
        )}
      </div>

      {active && (
        <button className="link center" onClick={() => timer.bump(FIFTEEN_MINUTES)}>
          {t.demo}
        </button>
      )}

      <p className="note">{t.note}</p>

      {ask?.kind === "finish" && (
        <ConfirmSheet
          title={t.confirmFinish}
          body={t.confirmFinishBody}
          figure={{ label: t.final, value: money(cost(ask.ms, rate), lang) }}
          confirm={t.confirmYes}
          cancel={t.cancel}
          onConfirm={() => {
            timer.finish(ask.ms);
            setAsk(null);
          }}
          onCancel={() => setAsk(null)}
        />
      )}

      {ask?.kind === "reset" && (
        <ConfirmSheet
          title={t.confirmReset}
          body={t.confirmResetBody}
          confirm={t.confirmClear}
          cancel={t.cancel}
          onConfirm={() => {
            timer.reset();
            setAsk(null);
          }}
          onCancel={() => setAsk(null)}
        />
      )}
    </main>
  );
}
