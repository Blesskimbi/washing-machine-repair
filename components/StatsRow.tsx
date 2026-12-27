"use client";
import type { Strings } from "@/lib/i18n";

type Props = {
  t: Strings;
  rate: string;
  /** only while idle: the rate locks once work starts */
  onEditRate?: () => void;
};

/** Two plain stats, no boxes. Rate on the right, unit on the left, and
 *  they stay side by side all the way down to 390px. */
export default function StatsRow({ t, rate, onEditRate }: Props) {
  return (
    <div className="stats">
      <div className="stat">
        <div className="eyebrow">{t.unit}</div>
        <div className="stat-value">{t.perMinute}</div>
      </div>

      <div className="stat">
        <div className="eyebrow">{t.hourlyRate}</div>
        <button
          className="stat-button stat-value num"
          onClick={onEditRate}
          disabled={!onEditRate}
          aria-label={`${t.hourlyRate}: ${rate}`}
        >
          {rate}
        </button>
      </div>
    </div>
  );
}
