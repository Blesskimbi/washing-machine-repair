"use client";
import Figure from "./Figure";
import Sheet from "./Sheet";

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
  return (
    <Sheet label={title} onClose={onCancel}>
      <h2>{title}</h2>
      <p>{body}</p>

      {figure && (
        <Figure label={figure.label} value={figure.value} />
      )}

      <div className="actions pair" style={{ marginTop: figure ? 0 : 20 }}>
        <button className="ghost" onClick={onCancel}>
          {cancel}
        </button>
        <button className="primary" data-autofocus onClick={onConfirm}>
          {confirm}
        </button>
      </div>
    </Sheet>
  );
}
