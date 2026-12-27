"use client";
import { useState } from "react";
import { parseRate } from "@/lib/billing";
import type { Strings } from "@/lib/i18n";
import Sheet from "./Sheet";

type Props = {
  t: Strings;
  rate: number;
  onSave: (rate: number) => void;
  onClose: () => void;
};

/** Set the hourly rate. Persian or Latin digits both read correctly;
 *  inputMode="decimal" keeps a phone on the number pad. */
export default function RateSheet({ t, rate, onSave, onClose }: Props) {
  const [value, setValue] = useState(String(rate));
  const parsed = parseRate(value);

  return (
    <Sheet label={t.rateTitle} onClose={onClose}>
      <h2>{t.rateTitle}</h2>
      <p>{t.rateHint}</p>

      <div className="stack" style={{ margin: "16px 0" }}>
        <label className="label" htmlFor="rate">
          {t.rateUnit}
        </label>
        <div className="field">
          <input
            id="rate"
            data-autofocus
            inputMode="decimal"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            aria-label={t.rateTitle}
          />
          <span className="unit">{t.rateUnit}</span>
        </div>
      </div>

      <div className="actions pair">
        <button className="ghost" onClick={onClose}>
          {t.cancel}
        </button>
        <button className="primary" disabled={parsed <= 0} onClick={() => onSave(parsed)}>
          {t.save}
        </button>
      </div>
    </Sheet>
  );
}
