import { amount } from "@/lib/bill";
import type { Lang, Strings } from "@/lib/i18n";
import type { Agreement } from "@/lib/job";

type Props = {
  t: Strings;
  lang: Lang;
  terms: Agreement;
  /** the technician can still change these before the customer accepts */
  onEdit?: () => void;
};

/** Everything the customer is agreeing to, in one place, including the
 *  zeros - a call-out fee of nothing is worth seeing before you start. */
export default function ChargesCard({ t, lang, terms, onEdit }: Props) {
  const c = terms.currency;

  return (
    <section className="card">
      <div className="row">
        <div className="job-title">{t.charges}</div>
        {onEdit && (
          <button className="link" onClick={onEdit}>
            {t.editCharges}
          </button>
        )}
      </div>

      <dl className="rows rows-tight">
        <div className="rows-line">
          <dt>{t.rate}</dt>
          <dd className="num">
            {amount(terms.rate, c, lang)}
            {t.perHour}
          </dd>
        </div>
        <div className="rows-line">
          <dt>{t.callOut}</dt>
          <dd className="num">{amount(terms.callOut, c, lang)}</dd>
        </div>
        <div className="rows-line">
          <dt>{t.minimum}</dt>
          <dd className="num">{amount(terms.minimum, c, lang)}</dd>
        </div>
      </dl>

      <p className="note note-start">{t.estimateNote}</p>
    </section>
  );
}
