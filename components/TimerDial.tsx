import type { Strings } from "@/lib/i18n";

type Props = { t: Strings; time: string; cost: string };

/** The circle: elapsed time over current cost, split by a thin divider.
 *  aria-live is off on purpose - a clock that announces every tick is
 *  unusable with a screen reader. */
export default function TimerDial({ t, time, cost }: Props) {
  return (
    <div className="dial">
      <div className="dial-label">{t.elapsed}</div>
      <div className="dial-time num" role="timer" aria-live="off">
        {time}
      </div>

      <div className="dial-divider" aria-hidden="true" />

      <div className="dial-label">{t.currentCost}</div>
      <div className="dial-cost num">{cost}</div>
    </div>
  );
}
