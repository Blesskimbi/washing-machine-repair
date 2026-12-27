"use client";
import { useEffect, useRef } from "react";

type Props = {
  label: string;
  onClose: () => void;
  children: React.ReactNode;
};

const FOCUSABLE =
  "button:not(:disabled), input:not(:disabled), [href], [tabindex]:not([tabindex='-1'])";

/** Open sheets, innermost last. A confirmation opened from inside the
 *  history modal stacks on top of it, and only the topmost sheet may
 *  answer Escape or hold the focus trap - otherwise one Escape would
 *  close both, and the page would unlock its scroll too early. */
const stack: object[] = [];

/** Bottom sheet on phones, centred dialog from 480px up.
 *  Closes on Escape or a tap outside, locks the page behind it and
 *  keeps the keyboard inside. Focus starts on [data-autofocus]. */
export default function Sheet({ label, onClose, children }: Props) {
  const sheet = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const box = sheet.current;
    if (!box) return;

    const token = {};
    stack.push(token);
    const topmost = () => stack[stack.length - 1] === token;

    const previous = document.activeElement as HTMLElement | null;
    const first = box.querySelector<HTMLElement>("[data-autofocus]");
    (first ?? box).focus();

    const onKey = (e: KeyboardEvent) => {
      if (!topmost()) return;

      if (e.key === "Escape") {
        onClose();
        return;
      }
      if (e.key !== "Tab") return;

      const items = Array.from(box.querySelectorAll<HTMLElement>(FOCUSABLE));
      if (!items.length) return;
      const edge = e.shiftKey ? items[0] : items[items.length - 1];
      if (document.activeElement === edge) {
        e.preventDefault();
        (e.shiftKey ? items[items.length - 1] : items[0]).focus();
      }
    };

    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", onKey);
      stack.splice(stack.indexOf(token), 1);
      // Only the last sheet out unlocks the page.
      if (!stack.length) document.body.style.overflow = "";
      previous?.focus?.();
    };
  }, [onClose]);

  return (
    <div className="scrim" onClick={onClose}>
      <div
        ref={sheet}
        className="sheet"
        role="dialog"
        aria-modal="true"
        aria-label={label}
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
      >
        {children}
      </div>
    </div>
  );
}
