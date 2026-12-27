"use client";
import { createContext, useContext, useEffect, useState } from "react";
import { seedHistory } from "@/lib/demoHistory";
import { archive, type PastInvoice } from "@/lib/history";
import {
  accept,
  bump,
  finish,
  freshJob,
  initialJob,
  isRunning,
  markPaid,
  pause,
  resume,
  setLang,
  workedMs,
  type Job,
  type PayMethod,
  type Terms,
} from "@/lib/job";

// The shape gained a history in round 3, and in round 4 the currency
// stopped being stored on the terms and started following the language.
// A store saved by an older build is ignored rather than merged into a
// state that makes no sense.
const KEY = "hwJob.v4";

type Store = { job: Job; history: PastInvoice[] };

const initialStore: Store = { job: initialJob, history: [] };

export type JobApi = {
  job: Job;
  history: PastInvoice[];
  loaded: boolean;
  running: boolean;
  worked: number;
  workedAt: (at: number) => number;
  accept: () => void;
  pause: () => void;
  resume: () => void;
  finish: (at: number) => void;
  markPaid: (method: PayMethod) => void;
  report: () => void;
  question: () => void;
  setTerms: (terms: Terms) => void;
  newJob: () => void;
  bump: (ms: number) => void;
  toggleLang: () => void;
};

const Ctx = createContext<JobApi | null>(null);

export function useJob() {
  const api = useContext(Ctx);
  if (!api) throw new Error("useJob must be used inside <JobProvider>");
  return api;
}

/** Holds the one job and the invoices behind it. It lives in the root
 *  layout rather than on the timer page, so the mini timer on another
 *  route reads the same clock and navigating never resets it. */
export default function JobProvider({ children }: { children: React.ReactNode }) {
  const [store, setStore] = useState<Store>(initialStore);
  const [now, setNow] = useState(0);
  const [loaded, setLoaded] = useState(false);

  const { job, history } = store;

  // Restore after mount so the server and the client render the same
  // first screen.
  useEffect(() => {
    try {
      const saved = localStorage.getItem(KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<Store>;
        if (typeof parsed?.job?.phase === "string" && Array.isArray(parsed.job.segments)) {
          setStore({
            job: { ...initialJob, ...parsed.job },
            history: Array.isArray(parsed.history) ? parsed.history : [],
          });
        }
      } else {
        setStore({ job: initialJob, history: seedHistory() });
      }
    } catch {}
    setNow(Date.now());
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(KEY, JSON.stringify(store));
    } catch {}
    document.documentElement.lang = job.lang;
    document.documentElement.dir = job.lang === "fa" ? "rtl" : "ltr";
  }, [store, loaded, job.lang]);

  const running = isRunning(job);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(id);
  }, [running]);

  // A tab that was asleep or in the background gets the real time back.
  useEffect(() => {
    const sync = () => setNow(Date.now());
    document.addEventListener("visibilitychange", sync);
    window.addEventListener("focus", sync);
    return () => {
      document.removeEventListener("visibilitychange", sync);
      window.removeEventListener("focus", sync);
    };
  }, []);

  const setJob = (fn: (j: Job) => Job) => setStore((s) => ({ ...s, job: fn(s.job) }));

  const api: JobApi = {
    job,
    history,
    loaded,
    running,
    worked: workedMs(job, now),
    workedAt: (at: number) => workedMs(job, at),

    accept: () => {
      const at = Date.now();
      setNow(at);
      setJob((j) => accept(j, at));
    },

    pause: () => setJob((j) => pause(j, Date.now())),

    resume: () => {
      const at = Date.now();
      setNow(at);
      setJob((j) => resume(j, at));
    },

    /** `at` is captured when the confirmation opens, so the amount the
     *  customer was shown is the amount that gets billed. */
    finish: (at: number) => setJob((j) => finish(j, at)),

    /** Paying both closes the job on screen and files it in the history. */
    markPaid: (method: PayMethod) =>
      setStore((s) => {
        const at = Date.now();
        const paid = markPaid(s.job, method, at);
        return { job: paid, history: [...s.history, archive(paid, s.history, at)] };
      }),

    report: () => setJob((j) => ({ ...j, reported: true })),
    question: () => setJob((j) => ({ ...j, questioned: true })),

    setTerms: (terms: Terms) => setJob((j) => ({ ...j, terms })),
    newJob: () => setJob(freshJob),
    bump: (ms: number) => setJob((j) => bump(j, ms)),

    /** Takes the currency with it while the job is still open; once the
     *  customer has accepted, the agreement holds the currency and this
     *  only changes the words. See setLang in lib/job.ts. */
    toggleLang: () => setJob((j) => setLang(j, j.lang === "fa" ? "en" : "fa")),
  };

  return <Ctx.Provider value={api}>{children}</Ctx.Provider>;
}
