"use client";
import { useEffect, useRef } from "react";

type Props = {
  label: string;
  onClose: () => void;
  children: React.ReactNode;
};

const FOCUSABLE = "button:not(:disabled), input:not(:disabled), [href], [tabindex]:not([tabindex='-1'])";

/** Bottom sheet on phones, centred dialog from 480px up.
 *  Closes on Escape or a tap outside, locks the page behind it and
 *  keeps the keyboard inside. Focus starts on [data-autofocus]. */
export default function Sheet({ label, onClose, children }: Props) {
  const sheet = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const box = sheet.current;
    if (!box) return;

    const first = box.querySelector<HTMLElement>("[data-autofocus]");
    (first ?? box).focus();

    const onKey = (e: KeyboardEvent) => {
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
      document.body.style.overflow = "";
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
