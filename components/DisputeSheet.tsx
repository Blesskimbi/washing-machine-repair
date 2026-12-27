"use client";
import { useState } from "react";
import type { Strings } from "@/lib/i18n";
import Sheet from "./Sheet";

type Props = {
  t: Strings;
  onSubmit: (reason: string) => void;
  onClose: () => void;
};

/** The customer's objection, in their own words. It is short on purpose:
 *  the technician reads it on the same screen and the two of them are
 *  standing next to each other. */
export default function DisputeSheet({ t, onSubmit, onClose }: Props) {
  const [reason, setReason] = useState("");
  const ready = reason.trim().length > 0;

  return (
    <Sheet label={t.disputeTitle} onClose={onClose}>
      <h2>{t.disputeTitle}</h2>
      <p>{t.disputeBody}</p>

      <label className="stack" style={{ margin: "16px 0" }}>
        <span className="label">{t.disputeReasonLabel}</span>
        <textarea
          className="textfield"
          rows={3}
          maxLength={240}
          data-autofocus
          placeholder={t.disputePlaceholder}
          value={reason}
          onChange={(e) => setReason(e.target.value)}
        />
      </label>

      <p className="note note-start">{t.disputeBlocks}</p>

      <div className="actions pair" style={{ marginTop: 14 }}>
        <button className="ghost" onClick={onClose}>
          {t.cancel}
        </button>
        <button className="primary" disabled={!ready} onClick={() => onSubmit(reason)}>
          {t.disputeSend}
        </button>
      </div>
    </Sheet>
  );
}
