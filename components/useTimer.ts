"use client";
import { useEffect, useState } from "react";
import type { Lang } from "@/lib/i18n";

export type Status = "idle" | "run" | "paused" | "done";

type Job = {
  lang: Lang;
  status: Status;
  ms: number;
  since: number;
  startedAt: number;
  finishedAt: number;
  rate: Record<Lang, string>;
};

const KEY = "hwTimer";

const initial: Job = {
  lang: "fa",
  status: "idle",
  ms: 0,
  since: 0,
  startedAt: 0,
  finishedAt: 0,
  rate: { fa: "1000000", en: "20" },
};

const elapsedAt = (j: Job, at: number) =>
  j.ms + (j.status === "run" ? Math.max(0, at - j.since) : 0);

export function useTimer() {
  const [job, setJob] = useState<Job>(initial);
  const [now, setNow] = useState(0);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(KEY);
      if (saved) setJob({ ...initial, ...JSON.parse(saved) });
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

  useEffect(() => {
    if (job.status !== "run") return;
    const id = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(id);
  }, [job.status]);

  return {
    job,
    loaded,
    elapsed: elapsedAt(job, now),
    elapsedNow: () => elapsedAt(job, Date.now()),

    start: () =>
      setJob((j) => {
        const at = Date.now();
        setNow(at);
        return { ...j, status: "run", since: at, startedAt: j.startedAt || at };
      }),

    pause: () =>
      setJob((j) => ({ ...j, status: "paused", ms: elapsedAt(j, Date.now()) })),

    finish: (ms: number) =>
      setJob((j) => ({ ...j, status: "done", ms, finishedAt: Date.now() })),

    reset: () =>
      setJob((j) => ({ ...j, status: "idle", ms: 0, since: 0, startedAt: 0, finishedAt: 0 })),

    bump: (extraMs: number) => setJob((j) => ({ ...j, ms: j.ms + extraMs })),

    setRate: (value: string) =>
      setJob((j) => ({ ...j, rate: { ...j.rate, [j.lang]: value } })),

    toggleLang: () => setJob((j) => ({ ...j, lang: j.lang === "fa" ? "en" : "fa" })),
  };
}
