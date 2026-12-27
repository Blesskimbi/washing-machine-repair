"use client";
import { useState } from "react";
import Link from "next/link";
import { amount, buildBill, estimateTotal, minutes } from "@/lib/bill";
import { clockParts } from "@/lib/billing";
import { demoJob } from "@/lib/demoJob";
import { text } from "@/lib/i18n";
import { disputeIsOpen, termsInForce, type PayMethod } from "@/lib/job";
import BreakdownSheet from "./BreakdownSheet";
import ChargesCard from "./ChargesCard";
import ConfirmSheet from "./ConfirmSheet";
import DisputeSheet from "./DisputeSheet";
import CustomerReceipt from "./CustomerReceipt";
import InvoiceDoc from "./InvoiceDoc";
import ProviderPayment from "./ProviderPayment";
import JobCard from "./JobCard";
import OptionsBar from "./OptionsBar";
import PaySheet from "./PaySheet";
import RecentInvoices from "./RecentInvoices";
import StepIndicator from "./StepIndicator";
import TermsSheet from "./TermsSheet";
import TimerRing from "./TimerRing";
import ViewSwitch, { type View } from "./ViewSwitch";
import { History, Moon, Sun } from "./icons";
import { useJob } from "./JobProvider";
import { useTheme } from "./useTheme";

const HOUR = 3600000;
const FIFTEEN_MINUTES = 15 * 60 * 1000;

type Ask = { kind: "finish"; at: number } | { kind: "decline" } | { kind: "newJob" };
type SheetName = "terms" | "breakdown" | "pay" | "dispute";

export default function ServiceTimer() {
  const timer = useJob();
  const { theme, toggle: toggleTheme } = useTheme();
  const { job, history, running, worked } = timer;
  const { lang, phase } = job;
  const t = text[lang];

  const [view, setView] = useState<View>("tech");
  const [ask, setAsk] = useState<Ask | null>(null);
  const [sheet, setSheet] = useState<SheetName | null>(null);

  const tech = view === "tech";
  const disputed = disputeIsOpen(job);
  /** Once the work is finished the document is the screen, so it takes the
   *  centre column and the ring stands down to a compact total above it. */
  const asDocument = phase === "review" || phase === "paid";
  const details = demoJob[lang];
  const terms = termsInForce(job);
  const bill = buildBill(terms, worked, job.parts);
  const { text: clockText, hasHours } = clockParts(worked, lang);
  const hours = Math.floor(worked / HOUR);

  const stage =
    phase === "work" ? (running ? "is-run" : "is-paused") : phase === "agree" ? "" : "is-done";

  const chip =
    phase === "agree"
      ? { label: t.chipAgree, cls: "" }
      : phase === "work"
        ? running
          ? { label: t.chipRun, cls: "badge-run" }
          : { label: t.chipPaused, cls: "badge-paused" }
        : phase === "review"
          ? { label: t.chipReview, cls: "" }
          : { label: t.chipPaid, cls: "badge-done" };

  const lead =
    phase === "agree"
      ? t.leadAgree
      : phase === "work"
        ? running
          ? t.leadWork
          : t.leadPaused
        : phase === "review"
          ? t.leadReview
          : t.leadPaid;

  const progress = phase === "agree" ? 0 : phase === "work" ? (worked % HOUR) / HOUR : 1;

  const accept = () => {
    timer.accept();
    setView("tech");
  };

  const pay = (method: PayMethod) => {
    timer.markPaid(method);
    setSheet(null);
  };

  const startOver = () => {
    timer.newJob();
    setView("tech");
    setAsk(null);
  };

  return (
    <main
      className={`stage stage-timer ${stage} view-${view}`}
      data-phase={phase}
    >
      <header className="topbar">
        <div className="wordmark">HYWORK</div>
        <div className="topbar-tools">
          <Link className="icon-pill" href="/history" aria-label={t.historyTitle}>
            <History />
          </Link>
          <button
            className="icon-pill"
            onClick={toggleTheme}
            aria-label={theme === "dark" ? t.toLight : t.toDark}
          >
            {theme === "dark" ? <Sun /> : <Moon />}
          </button>
          <button
            className="pill"
            onClick={timer.toggleLang}
            aria-label={t.langLabel}
          >
            {t.lang}
          </button>
        </div>
      </header>

      {/* One column on a phone, three from 1024px up. The markup order is
          the phone order; .head becomes the far side panel there, and
          .body hands its three children to the grid with display:contents.
          Past invoices live in .head because the phone does not show them,
          so their position in the markup only matters to the wide layout. */}
      <div className="head">
        <div className="a-steps">
          <StepIndicator phase={phase} t={t} />
        </div>
        <div className="a-view">
          <ViewSwitch view={view} onChange={setView} t={t} />
          {!tech && <p className="viewnote">{t.customerView}</p>}
        </div>
        <div className="a-recent">
          <RecentInvoices t={t} lang={lang} history={history} />
        </div>
      </div>

      <div className="body">
        <div className="a-job">
          <JobCard t={t} details={details} view={view} chip={chip.label} chipClass={chip.cls} />
        </div>

        <div className={`a-dial ${asDocument ? "doc-wrap" : "dial-wrap"}`}>
          {asDocument ? (
            <>
              <div className="doc-figure">
                <span className="eyebrow">{t.total}</span>
                <strong className="num">
                  {amount(bill.total, bill.currency, lang)}
                </strong>
                <span className={`badge ${chip.cls}`}>{chip.label}</span>
              </div>

              {phase === "review" && (
                <InvoiceDoc
                  t={t}
                  lang={lang}
                  job={job}
                  terms={terms}
                  bill={bill}
                  worked={worked}
                  details={details}
                />
              )}

              {/* Paid: each side sees its own confirmation. */}
              {phase === "paid" &&
                (tech ? (
                  <ProviderPayment
                    t={t}
                    lang={lang}
                    job={job}
                    bill={bill}
                    worked={worked}
                    details={details}
                  />
                ) : (
                  <CustomerReceipt
                    t={t}
                    lang={lang}
                    job={job}
                    bill={bill}
                    worked={worked}
                    details={details}
                  />
                ))}
            </>
          ) : (
          <TimerRing progress={progress} active={phase === "work"}>
            <span className={`badge ${chip.cls}`}>{chip.label}</span>

            {phase === "agree" && (
              <>
                <div className="eyebrow">{t.estimate}</div>
                <div className="face-total num">
                  {amount(estimateTotal(terms), terms.currency, lang)}
                </div>
                <div className="face-hours num">
                  {minutes(terms.estimateMin, lang)} {t.minutesUnit}
                </div>
              </>
            )}

            {phase === "work" && (
              <>
                <div className="clock num" role="timer" aria-live="off">
                  {hasHours ? (
                    clockText
                  ) : (
                    <>
                      <span className="off">{clockText.slice(0, 3)}</span>
                      {clockText.slice(3)}
                    </>
                  )}
                </div>
                <div className="eyebrow" style={{ marginTop: 4 }}>
                  {t.total}
                </div>
                <div className="face-cost num">
                  {amount(bill.total, bill.currency, lang)}
                </div>
                {bill.minimumApplied ? (
                  <div className="face-hours">{t.minApplied}</div>
                ) : (
                  hours > 0 && (
                    <div className="face-hours num">
                      {minutes(hours, lang)}{" "}
                      {hours === 1 ? t.hoursDoneOne : t.hoursDoneMany}
                    </div>
                  )
                )}
              </>
            )}

          </TimerRing>
          )}

          {/* The two figures the spec puts under the circle. The wide
              layout has room for them; the phone keeps its single column. */}
          {!asDocument && (
          <dl className="ring-stats">
            <div>
              <dt className="eyebrow">{t.rate}</dt>
              <dd className="num">{amount(terms.rate, terms.currency, lang)}</dd>
            </div>
            <div>
              <dt className="eyebrow">{t.billingUnit}</dt>
              <dd>{t.perMinute}</dd>
            </div>
          </dl>
          )}

          <p className="lead" aria-live="polite">
            {lead}
          </p>

          {tech && job.reported && <p className="notice">{t.reported}</p>}
          {tech && disputed && (
            <p className="notice">
              {t.disputeOpen} <span className="notice-quote">{job.dispute?.reason}</span>
            </p>
          )}
          {!tech && job.reported && <p className="notice">{t.reportedThanks}</p>}
          {!tech && disputed && <p className="notice">{t.disputeThanks}</p>}
          {job.dispute?.resolvedAt ? (
            <p className="notice notice-done">{t.disputeResolved}</p>
          ) : null}

          {tech && running && (
            <button className="link" onClick={() => timer.bump(FIFTEEN_MINUTES)}>
              {t.demo}
            </button>
          )}
        </div>

        {/* Always rendered so the wide layout can keep it in view; the
            phone still only shows it while the charges are being agreed. */}
        <div className="a-charges">
          <ChargesCard
            t={t}
            lang={lang}
            terms={terms}
            onEdit={tech && phase === "agree" ? () => setSheet("terms") : undefined}
          />
        </div>
      </div>

      <p className="note a-note">{t.note}</p>

      <OptionsBar
        phase={phase}
        view={view}
        running={running}
        t={t}
        canStart={terms.rate > 0}
        onEditCharges={() => setSheet("terms")}
        onHandOver={() => setView("customer")}
        onAccept={accept}
        onDecline={() => setAsk({ kind: "decline" })}
        onPause={timer.pause}
        onResume={timer.resume}
        onFinish={() => setAsk({ kind: "finish", at: Date.now() })}
        onBreakdown={() => setSheet("breakdown")}
        onReport={timer.report}
        onDispute={() => setSheet("dispute")}
        onResolveDispute={timer.resolveDispute}
        disputed={disputed}
        onApprove={() => setSheet("pay")}
        onNewJob={() => setAsk({ kind: "newJob" })}
      />

      {sheet === "terms" && (
        <TermsSheet
          t={t}
          lang={lang}
          currency={terms.currency}
          terms={job.terms}
          onSave={(next) => {
            timer.setTerms(next);
            setSheet(null);
          }}
          onClose={() => setSheet(null)}
        />
      )}

      {sheet === "breakdown" && (
        <BreakdownSheet
          t={t}
          lang={lang}
          job={job}
          bill={bill}
          worked={worked}
          onClose={() => setSheet(null)}
        />
      )}

      {sheet === "dispute" && (
        <DisputeSheet
          t={t}
          onSubmit={(reason) => {
            timer.dispute(reason);
            setSheet(null);
          }}
          onClose={() => setSheet(null)}
        />
      )}

      {sheet === "pay" && (
        <PaySheet
          t={t}
          lang={lang}
          total={bill.total}
          currency={bill.currency}
          onPick={pay}
          onClose={() => setSheet(null)}
        />
      )}

      {ask?.kind === "finish" && (
        <ConfirmSheet
          title={t.confirmFinish}
          body={t.confirmFinishBody}
          figure={{
            label: t.final,
            value: amount(
              buildBill(terms, timer.workedAt(ask.at), job.parts).total,
              terms.currency,
              lang
            ),
          }}
          confirm={t.confirmYes}
          cancel={t.cancel}
          onConfirm={() => {
            timer.finish(ask.at);
            setAsk(null);
          }}
          onCancel={() => setAsk(null)}
        />
      )}

      {ask?.kind === "decline" && (
        <ConfirmSheet
          title={t.confirmDecline}
          body={t.confirmDeclineBody}
          confirm={t.confirmDeclineYes}
          cancel={t.cancel}
          onConfirm={startOver}
          onCancel={() => setAsk(null)}
        />
      )}

      {ask?.kind === "newJob" && (
        <ConfirmSheet
          title={t.confirmReset}
          body={t.confirmResetBody}
          confirm={t.confirmClear}
          cancel={t.cancel}
          onConfirm={startOver}
          onCancel={() => setAsk(null)}
        />
      )}
    </main>
  );
}
