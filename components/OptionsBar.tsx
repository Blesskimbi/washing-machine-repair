"use client";
import type { Strings } from "@/lib/i18n";
import type { Phase } from "@/lib/job";
import { Pause, Play, Receipt, Stop, Tag, Undo } from "./icons";
import type { View } from "./ViewSwitch";

type Props = {
  phase: Phase;
  view: View;
  running: boolean;
  t: Strings;
  canStart: boolean;
  onEditCharges: () => void;
  onHandOver: () => void;
  onAccept: () => void;
  onDecline: () => void;
  onPause: () => void;
  onResume: () => void;
  onFinish: () => void;
  onBreakdown: () => void;
  onReport: () => void;
  onDispute: () => void;
  onResolveDispute: () => void;
  /** true while the customer's objection is still open */
  disputed: boolean;
  onApprove: () => void;
  onNewJob: () => void;
};

/** The options depend on the phase and on who is holding the phone.
 *  The customer never gets a control that changes the bill, and the
 *  primary button is always last so it keeps the same side. */
export default function OptionsBar({
  phase,
  view,
  running,
  t,
  canStart,
  onEditCharges,
  onHandOver,
  onAccept,
  onDecline,
  onPause,
  onResume,
  onFinish,
  onBreakdown,
  onReport,
  onDispute,
  onResolveDispute,
  disputed,
  onApprove,
  onNewJob,
}: Props) {
  const tech = view === "tech";

  return (
    <nav className="bar" aria-label={t.viewAs}>
      <div className="bar-inner">
        {phase === "agree" &&
          (tech ? (
            <>
              <button className="ghost" onClick={onEditCharges}>
                <Tag />
                {t.editCharges}
              </button>
              <button className="primary" disabled={!canStart} onClick={onHandOver}>
                {t.handOver}
              </button>
            </>
          ) : (
            <>
              <button className="ghost" onClick={onDecline}>
                {t.notNow}
              </button>
              <button className="primary" disabled={!canStart} onClick={onAccept}>
                <Play />
                {t.accept}
              </button>
            </>
          ))}

        {phase === "work" &&
          (tech ? (
            <>
              {!running && (
                <button className="ghost" onClick={onNewJob}>
                  <Undo />
                  {t.newJob}
                </button>
              )}
              <button onClick={onFinish}>
                <Stop />
                {t.finish}
              </button>
              {running ? (
                <button className="primary" onClick={onPause}>
                  <Pause />
                  {t.pause}
                </button>
              ) : (
                <button className="primary" onClick={onResume}>
                  <Play />
                  {t.resume}
                </button>
              )}
            </>
          ) : (
            <>
              <button className="ghost" onClick={onBreakdown}>
                <Receipt />
                {t.breakdown}
              </button>
              <button className="ghost" onClick={onReport}>
                {t.report}
              </button>
            </>
          ))}

        {phase === "review" &&
          (tech ? (
            <>
              <button className="ghost" onClick={onBreakdown}>
                <Receipt />
                {t.breakdown}
              </button>
              {disputed ? (
                <button className="primary" onClick={onResolveDispute}>
                  {t.disputeResolve}
                </button>
              ) : (
                <button className="primary" onClick={onHandOver}>
                  {t.handOver}
                </button>
              )}
            </>
          ) : (
            <>
              <button className="ghost" disabled={disputed} onClick={onDispute}>
                {t.dispute}
              </button>
              <button
                className="primary"
                disabled={disputed}
                onClick={onApprove}
                title={disputed ? t.disputeBlocks : undefined}
              >
                {t.approve}
              </button>
            </>
          ))}

        {phase === "paid" &&
          (tech ? (
            <>
              <button className="ghost" onClick={onBreakdown}>
                <Receipt />
                {t.receipt}
              </button>
              <button className="primary" onClick={onNewJob}>
                {t.newJob}
              </button>
            </>
          ) : (
            <button className="ghost" onClick={onBreakdown}>
              <Receipt />
              {t.receipt}
            </button>
          ))}
      </div>
    </nav>
  );
}
