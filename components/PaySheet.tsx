"use client";
import { amount } from "@/lib/bill";
import type { Lang, Strings } from "@/lib/i18n";
import type { Currency, PayMethod } from "@/lib/job";
import Sheet from "./Sheet";

type Props = {
  t: Strings;
  lang: Lang;
  total: number;
  currency: Currency;
  onPick: (method: PayMethod) => void;
  onClose: () => void;
};

/** No real payment happens here - this records how it was settled. */
export default function PaySheet({ t, lang, total, currency, onPick, onClose }: Props) {
  return (
    <Sheet label={t.payWith} onClose={onClose}>
      <h2>{t.payWith}</h2>

      <div className="sheet-figure">
        <span className="label">{t.total}</span>
        <strong className="num">{amount(total, currency, lang)}</strong>
      </div>

      <div className="actions pair">
        <button data-autofocus onClick={() => onPick("cash")}>
          {t.cash}
        </button>
        <button onClick={() => onPick("card")}>{t.card}</button>
      </div>

      {/* No gateway, and no card details are ever asked for: this records
          an online settlement the same way the other two do. */}
      <div className="actions" style={{ marginTop: 10 }}>
        <button onClick={() => onPick("online")}>
          {t.online}
          <span className="tag demo-tag">{t.demoData}</span>
        </button>
      </div>

      <div className="actions" style={{ marginTop: 10 }}>
        <button className="link" onClick={onClose}>
          {t.cancel}
        </button>
      </div>
    </Sheet>
  );
}
