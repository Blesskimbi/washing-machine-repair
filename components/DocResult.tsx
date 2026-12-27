import OrderThumb from "./OrderThumb";
import { Check } from "./icons";

type Props = {
  title: string;
  body: string;
  figure: string;
  badge: string;
  thumbAlt: string;
};

/** The head both confirmation screens share: a success mark, what
 *  happened, the amount, and a badge saying where it stands. */
export default function DocResult({ title, body, figure, badge, thumbAlt }: Props) {
  return (
    <header className="result">
      <span className="result-mark" aria-hidden="true">
        <Check size={20} />
      </span>

      <h2 className="result-title">{title}</h2>
      <p className="result-body">{body}</p>

      <div className="result-figure num">{figure}</div>
      <span className="badge badge-done">{badge}</span>

      <div className="result-thumb">
        <OrderThumb alt={thumbAlt} />
      </div>
    </header>
  );
}
