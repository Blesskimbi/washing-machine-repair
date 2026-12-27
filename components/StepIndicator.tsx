import type { Strings } from "@/lib/i18n";
import type { Phase } from "@/lib/job";

const ORDER: Phase[] = ["agree", "work", "review", "paid"];

export default function StepIndicator({ phase, t }: { phase: Phase; t: Strings }) {
  const labels: Record<Phase, string> = {
    agree: t.stepAgree,
    work: t.stepWork,
    review: t.stepReview,
    paid: t.stepPaid,
  };
  const at = ORDER.indexOf(phase);

  return (
    <ol className="steps">
      {ORDER.map((step, i) => (
        <li
          key={step}
          className={`step${i < at ? " step-done" : ""}${i === at ? " step-now" : ""}`}
          aria-current={i === at ? "step" : undefined}
        >
          <span className="step-dot" aria-hidden="true" />
          {labels[step]}
        </li>
      ))}
    </ol>
  );
}
