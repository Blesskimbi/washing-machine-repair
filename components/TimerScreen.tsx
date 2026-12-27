"use client";
import { useState } from "react";
import { clockParts } from "@/lib/billing";
import { toman } from "@/lib/format";
import { text } from "@/lib/i18n";
import ActionBar from "./ActionBar";
import QuietToggles from "./QuietToggles";
import StatsRow from "./StatsRow";
import TimerDial from "./TimerDial";
import { useTimer } from "./TimerProvider";

export default function TimerScreen() {
  const timer = useTimer();
  const { lang, rate, current } = timer.state;
  const t = text[lang];

  const [sheet, setSheet] = useState<"rate" | "history" | null>(null);

  const live = current !== null;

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
          onEditRate={live ? undefined : () => setSheet("rate")}
        />
      </div>

      <ActionBar
        t={t}
        live={live}
        running={timer.running}
        onHistory={() => setSheet("history")}
        onRestart={timer.restart}
        onEnd={() => timer.end(Date.now())}
        onToggle={!live ? timer.start : timer.running ? timer.pause : timer.resume}
      />
    </main>
  );
}
