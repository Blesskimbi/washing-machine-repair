"use client";
import type { Strings } from "@/lib/i18n";
import { History, Pause, Play, Restart, Stop } from "./icons";

type Props = {
  t: Strings;
  /** a session exists (running or paused) */
  live: boolean;
  running: boolean;
  onHistory: () => void;
  onRestart: () => void;
  onEnd: () => void;
  onToggle: () => void;
};

/** One floating pill. The visual order is History, Restart, End, then
 *  Pause/Resume, left to right, in both reading directions - the bar sets
 *  direction: ltr so RTL does not reverse it. Restart and End need a live
 *  session; when idle the right-hand item reads Start. */
export default function ActionBar({
  t,
  live,
  running,
  onHistory,
  onRestart,
  onEnd,
  onToggle,
}: Props) {
  return (
    <nav className="bar" aria-label={t.historyTitle}>
      <button onClick={onHistory}>
        <History />
        <span>{t.history}</span>
      </button>

      <button onClick={onRestart} disabled={!live}>
        <Restart />
        <span>{t.restart}</span>
      </button>

      <button onClick={onEnd} disabled={!live}>
        <Stop />
        <span>{t.end}</span>
      </button>

      <button className="bar-primary" onClick={onToggle}>
        {running ? <Pause /> : <Play />}
        <span>{!live ? t.start : running ? t.pause : t.resume}</span>
      </button>
    </nav>
  );
}
