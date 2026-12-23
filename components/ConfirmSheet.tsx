"use client";
import { useEffect, useRef } from "react";

type Props = {
  title: string;
  body: string;
  confirm: string;
  cancel: string;
  figure?: { label: string; value: string };
  onConfirm: () => void;
  onCancel: () => void;
};

export default function ConfirmSheet({
  title,
  body,
  confirm,
  cancel,
  figure,
  onConfirm,
  onCancel,
}: Props) {
  const confirmButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    confirmButton.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onCancel();
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [onCancel]);

  return (
    <div className="scrim" onClick={onCancel}>
      <div
        className="sheet"
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(e) => e.stopPropagation()}
      >
        <h2>{title}</h2>
        <p>{body}</p>

        {figure && (
          <div className="sheet-figure">
            <span className="label">{figure.label}</span>
            <strong className="num">{figure.value}</strong>
          </div>
        )}

        <div className="actions pair" style={{ marginTop: figure ? 0 : 20 }}>
          <button className="ghost" onClick={onCancel}>
            {cancel}
          </button>
          <button ref={confirmButton} className="primary" onClick={onConfirm}>
            {confirm}
          </button>
        </div>
      </div>
    </div>
  );
}
