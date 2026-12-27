type Props = {
  label: string;
  value: string;
  /** optional status under the amount, e.g. a Paid badge */
  badge?: { text: string; tone: "paid" | "pending" };
  /** accent carries the final total of a document; panel is everything else */
  tone?: "panel" | "accent";
};

/** One money figure, the same everywhere it appears: the label above, the
 *  amount under it, both centred on the same axis, and an optional status
 *  below. Used by the sheets and by the documents so a total never reads
 *  one way on one screen and another way on the next. */
export default function Figure({ label, value, badge, tone = "panel" }: Props) {
  return (
    <div className={`figure figure-${tone}`}>
      <span className="figure-label">{label}</span>
      <strong className="figure-value num">{value}</strong>
      {badge && (
        <span className={`badge ${badge.tone === "paid" ? "badge-paid" : "badge-paused"}`}>
          {badge.text}
        </span>
      )}
    </div>
  );
}
