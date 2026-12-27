"use client";
import { useEffect, useState } from "react";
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
  workedMs,
  type Job,
  type PayMethod,
  type Terms,
} from "@/lib/job";

// New shape in round 2, so a job saved by the old build is ignored
// rather than merged into a state that makes no sense.
const KEY = "hwJob";

export function useJob() {
  const [job, setJob] = useState<Job>(initialJob);
  const [now, setNow] = useState(0);
  const [loaded, setLoaded] = useState(false);

  // Restore after mount so the server and the client render the same
  // first screen.
  useEffect(() => {
    try {
      const saved = localStorage.getItem(KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Job;
        if (typeof parsed?.phase === "string" && Array.isArray(parsed.segments)) {
          setJob({ ...initialJob, ...parsed });
        }
      }
    } catch {}
    setNow(Date.now());
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(KEY, JSON.stringify(job));
    } catch {}
    document.documentElement.lang = job.lang;
    document.documentElement.dir = job.lang === "fa" ? "rtl" : "ltr";
  }, [job, loaded]);

  const running = isRunning(job);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(id);
  }, [running]);

  return {
    job,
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

    markPaid: (method: PayMethod) => setJob((j) => markPaid(j, method, Date.now())),

    report: () => setJob((j) => ({ ...j, reported: true })),
    question: () => setJob((j) => ({ ...j, questioned: true })),

    setTerms: (terms: Terms) => setJob((j) => ({ ...j, terms })),
    newJob: () => setJob(freshJob),
    bump: (ms: number) => setJob((j) => bump(j, ms)),
    toggleLang: () => setJob((j) => ({ ...j, lang: j.lang === "fa" ? "en" : "fa" })),
  };
}
