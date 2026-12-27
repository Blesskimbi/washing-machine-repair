"use client";
import { useState } from "react";
import { amount, estimateTotal, minutes } from "@/lib/bill";
import { parseRate } from "@/lib/billing";
import type { Lang, Strings } from "@/lib/i18n";
import type { Currency, Terms } from "@/lib/job";
import Sheet from "./Sheet";

type Props = {
  t: Strings;
  lang: Lang;
  /** the currency in force; it follows the language, so it is not editable here */
  currency: Currency;
  terms: Terms;
  onSave: (terms: Terms) => void;
  onClose: () => void;
};

type MoneyKey = "rate" | "callOut" | "minimum";

export default function TermsSheet({ t, lang, currency, terms, onSave, onClose }: Props) {
  const [draft, setDraft] = useState<Terms>(terms);
  const c = currency;

  // Amounts are kept per currency, so switching never carries a number
  // from toman into dollars.
  const setMoney = (key: MoneyKey, value: string) =>
    setDraft((d) => ({ ...d, [key]: { ...d[key], [c]: value } }));

  const rate = parseRate(draft.rate[c]);
  const estimateMin = parseRate(draft.estimateMin);

  const preview = estimateTotal({
    currency: c,
    rate,
    callOut: parseRate(draft.callOut[c]),
    minimum: parseRate(draft.minimum[c]),
    estimateMin,
    acceptedAt: 0,
  });

  const field = (key: MoneyKey, label: string) => (
    <label className="stack">
      <span className="label">{label}</span>
      <div className="field">
        <input
          className="num"
          inputMode="decimal"
          autoComplete="off"
          value={draft[key][c]}
          onChange={(e) => setMoney(key, e.target.value)}
        />
        <span className="unit">{c === "IRR" ? t.cIRR : t.cUSD}</span>
      </div>
    </label>
  );

  return (
    <Sheet label={t.charges} onClose={onClose}>
      <h2>{t.charges}</h2>
      <p>{t.rateHint}</p>

      <div className="stack" style={{ margin: "16px 0" }}>
        {/* Not a choice: the currency comes from the language, so these
            figures are this language's figures. The other currency keeps
            its own, untouched, and nothing is ever converted. */}
        <div className="currency-line">
          <span className="label">{t.currency}</span>
          <span className="currency-value">{c === "IRR" ? t.cIRR : t.cUSD}</span>
        </div>
        <p className="note note-start">{t.currencyFollowsLang}</p>

        {field("rate", t.rate)}
        {field("callOut", t.callOut)}
        {field("minimum", t.minimum)}

        <label className="stack">
          <span className="label">{t.estimateTime}</span>
          <div className="field">
            <input
              className="num"
              inputMode="numeric"
              autoComplete="off"
              data-autofocus
              value={draft.estimateMin}
              onChange={(e) => setDraft((d) => ({ ...d, estimateMin: e.target.value }))}
            />
            <span className="unit">{t.minutesUnit}</span>
          </div>
        </label>
      </div>

      <div className="sheet-figure">
        <span className="label">
          {t.estimate} · {minutes(estimateMin, lang)} {t.minutesUnit}
        </span>
        <strong className="num">{amount(preview, c, lang)}</strong>
      </div>

      <div className="actions pair">
        <button className="ghost" onClick={onClose}>
          {t.cancel}
        </button>
        <button className="primary" disabled={!rate} onClick={() => onSave(draft)}>
          {t.save}
        </button>
      </div>
    </Sheet>
  );
}
