"use client";
import { useState } from "react";
import { clockParts, costOf } from "@/lib/billing";
import { toman } from "@/lib/format";
import { text } from "@/lib/i18n";
import { activeMs } from "@/lib/timer";
import ActionBar from "./ActionBar";
import ConfirmSheet from "./ConfirmSheet";
import HistoryModal from "./HistoryModal";
import QuietToggles from "./QuietToggles";
import RateSheet from "./RateSheet";
import StatsRow from "./StatsRow";
import TimerDial from "./TimerDial";
import { useTimer } from "./TimerProvider";

/** `at` is captured when the End confirmation opens, so the amount the
 *  user approves is exactly the amount that gets saved. */
type Ask = { kind: "end"; at: number } | { kind: "restart" };

export default function TimerScreen() {
  const timer = useTimer();
  const { lang, rate, current } = timer.state;
  const t = text[lang];

  const [rateOpen, setRateOpen] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [ask, setAsk] = useState<Ask | null>(null);

  const live = current !== null;

  const endFigure = (at: number) =>
    toman(current ? costOf(activeMs(current, at), rate) : 0, lang);

  return (
    <main className="screen">
      <div className="screen-top">
        <QuietToggles t={t} lang={lang} onLang={timer.setLang} />
      </div>

      <div className="screen-main">
        <TimerDial
          t={t}
          time={clockParts(timer.elapsed, lang).text}
          cost={toman(timer.cost, lang)}
        />

        <StatsRow
          t={t}
          rate={toman(rate, lang)}
          onEditRate={live ? undefined : () => setRateOpen(true)}
        />
      </div>

      <ActionBar
        t={t}
        live={live}
        running={timer.running}
        onHistory={() => setHistoryOpen(true)}
        onRestart={() => setAsk({ kind: "restart" })}
        onEnd={() => setAsk({ kind: "end", at: Date.now() })}
        onToggle={!live ? timer.start : timer.running ? timer.pause : timer.resume}
      />

      {historyOpen && <HistoryModal onClose={() => setHistoryOpen(false)} />}

      {rateOpen && (
        <RateSheet
          t={t}
          rate={rate}
          onSave={(next) => {
            timer.setRate(next);
            setRateOpen(false);
          }}
          onClose={() => setRateOpen(false)}
        />
      )}

      {ask?.kind === "end" && (
        <ConfirmSheet
          title={t.confirmEndTitle}
          body={t.confirmEndBody}
          figure={{ label: t.finalAmount, value: endFigure(ask.at) }}
          confirm={t.confirmEndYes}
          cancel={t.cancel}
          onConfirm={() => {
            timer.end(ask.at);
            setAsk(null);
          }}
          onCancel={() => setAsk(null)}
        />
      )}

      {ask?.kind === "restart" && (
        <ConfirmSheet
          title={t.confirmRestartTitle}
          body={t.confirmRestartBody}
          confirm={t.confirmRestartYes}
          cancel={t.cancel}
          onConfirm={() => {
            timer.restart();
            setAsk(null);
          }}
          onCancel={() => setAsk(null)}
        />
      )}
    </main>
  );
}
