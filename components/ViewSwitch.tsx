"use client";
import type { Strings } from "@/lib/i18n";

export type View = "tech" | "customer";

type Props = {
  view: View;
  onChange: (view: View) => void;
  t: Strings;
};

/** One device, two people. Switching is meant to feel like handing
 *  the phone over, so it stays visible rather than hidden in a menu. */
export default function ViewSwitch({ view, onChange, t }: Props) {
  return (
    <div className="viewswitch" role="group" aria-label={t.viewAs}>
      <button
        className={view === "tech" ? "on" : ""}
        aria-pressed={view === "tech"}
        onClick={() => onChange("tech")}
      >
        {t.technician}
      </button>
      <button
        className={view === "customer" ? "on" : ""}
        aria-pressed={view === "customer"}
        onClick={() => onChange("customer")}
      >
        {t.customer}
      </button>
    </div>
  );
}
