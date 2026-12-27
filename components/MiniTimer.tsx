"use client";
import { usePathname, useRouter } from "next/navigation";
import { clockParts } from "@/lib/billing";
import { text } from "@/lib/i18n";
import { Pause, Play } from "./icons";
import { useTimer } from "./TimerProvider";

/** The pill that follows the timer around the site. Mounted once in the
 *  root layout, so navigating never resets it. Hidden when idle and on
 *  the timer page itself, where the real controls are. */
export default function MiniTimer() {
  const timer = useTimer();
  const pathname = usePathname();
  const router = useRouter();
  const t = text[timer.state.lang];

  if (!timer.ready || !timer.state.current || pathname === "/") return null;

  const running = timer.running;

  return (
    <div className="mini" dir="ltr">
      <button
        className="mini-time num"
        onClick={() => router.push("/")}
        aria-label={t.openTimer}
      >
        {clockParts(timer.elapsed, timer.state.lang).text}
      </button>

      <button
        className="mini-round"
        onClick={timer.resume}
        disabled={running}
        aria-label={t.resume}
      >
        <Play size={14} />
      </button>

      <button
        className="mini-icon"
        onClick={timer.pause}
        disabled={!running}
        aria-label={t.pause}
      >
        <Pause size={14} />
      </button>
    </div>
  );
}
