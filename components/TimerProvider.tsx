"use client";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { costOf } from "@/lib/billing.ts";
import type { Lang } from "@/lib/i18n.ts";
import {
  activeMs,
  end,
  initialState,
  isRunning,
  markPaid,
  parseState,
  pause,
  restart,
  resume,
  setLang,
  setRate,
  start,
  type TimerState,
} from "@/lib/timer.ts";
import { seedInvoices } from "@/lib/demoInvoices.ts";

const KEY = "hwTimer.v1";
const CHANNEL = "hywork-timer";
const TICK = 250;

/** Identifies writes from this tab so its own broadcasts are ignored. */
const TAB = Math.random().toString(36).slice(2);

type Api = {
  state: TimerState;
  now: number;
  ready: boolean;
  running: boolean;
  elapsed: number;
  cost: number;
  start: () => void;
  pause: () => void;
  resume: () => void;
  end: (at: number) => void;
  restart: () => void;
  markPaid: (sessionId: string) => void;
  setRate: (rate: number) => void;
  setLang: (lang: Lang) => void;
};

const Ctx = createContext<Api | null>(null);

export function useTimer() {
  const api = useContext(Ctx);
  if (!api) throw new Error("useTimer must be used inside <TimerProvider>");
  return api;
}

const read = (): string | null => {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
};

const write = (state: TimerState) => {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // Private mode or a full quota. The timer still works for this session;
    // only persistence is lost, and that must never take the page down.
  }
};

export default function TimerProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<TimerState>(initialState);
  const [now, setNow] = useState(0);
  const [ready, setReady] = useState(false);
  const channel = useRef<BroadcastChannel | null>(null);
  /** set while applying another tab's state, so it is not echoed back */
  const incoming = useRef(false);

  // Restore after mount, never during render: the server and the first client
  // paint must agree, and a pre-paint script cannot live in the React tree.
  useEffect(() => {
    const saved = read();
    setState(saved ? parseState(saved) : { ...initialState, invoices: seedInvoices() });
    setNow(Date.now());
    setReady(true);
  }, []);

  // Persist and tell the other tabs.
  useEffect(() => {
    if (!ready) return;
    write(state);

    document.documentElement.lang = state.lang;
    document.documentElement.dir = state.lang === "fa" ? "rtl" : "ltr";

    if (incoming.current) {
      incoming.current = false;
      return;
    }
    channel.current?.postMessage({ from: TAB, state });
  }, [state, ready]);

  // Listen for the other tabs. BroadcastChannel is the fast path; the storage
  // event covers browsers where it is unavailable.
  useEffect(() => {
    if (!ready) return;

    const apply = (next: TimerState) => {
      incoming.current = true;
      setState(next);
      setNow(Date.now());
    };

    let bc: BroadcastChannel | null = null;
    try {
      bc = new BroadcastChannel(CHANNEL);
      bc.onmessage = (e: MessageEvent) => {
        if (e.data?.from !== TAB && e.data?.state) apply(e.data.state as TimerState);
      };
      channel.current = bc;
    } catch {
      // No BroadcastChannel here; the storage event below still syncs.
    }

    const onStorage = (e: StorageEvent) => {
      if (e.key === KEY) apply(parseState(e.newValue));
    };
    window.addEventListener("storage", onStorage);

    return () => {
      window.removeEventListener("storage", onStorage);
      bc?.close();
      channel.current = null;
    };
  }, [ready]);

  // Only runs while a segment is open, and only re-reads the clock. Nothing
  // is accumulated here: elapsed time always comes from the timestamps.
  const running = isRunning(state.current);
  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setNow(Date.now()), TICK);
    return () => clearInterval(id);
  }, [running]);

  // A tab that was asleep or backgrounded gets the real time back on wake.
  useEffect(() => {
    const sync = () => setNow(Date.now());
    document.addEventListener("visibilitychange", sync);
    window.addEventListener("focus", sync);
    return () => {
      document.removeEventListener("visibilitychange", sync);
      window.removeEventListener("focus", sync);
    };
  }, []);

  const at = useCallback(<T,>(fn: (st: TimerState, when: number) => T) => {
    const when = Date.now();
    setNow(when);
    return { fn, when };
  }, []);

  const api = useMemo<Api>(() => {
    const elapsed = state.current ? activeMs(state.current, now) : 0;
    return {
      state,
      now,
      ready,
      running,
      elapsed,
      cost: costOf(elapsed, state.rate),
      start: () => {
        const { when } = at(start);
        setState((s) => start(s, when));
      },
      pause: () => setState((s) => pause(s, Date.now())),
      resume: () => {
        const { when } = at(resume);
        setState((s) => resume(s, when));
      },
      /** `at` is captured when the confirmation opens, so the figure the user
       *  approved is the figure that gets saved. */
      end: (when: number) => setState((s) => end(s, when)),
      restart: () => setState(restart),
      markPaid: (sessionId: string) =>
        setState((s) => markPaid(s, sessionId, Date.now())),
      setRate: (rate: number) => setState((s) => setRate(s, rate)),
      setLang: (lang: Lang) => setState((s) => setLang(s, lang)),
    };
  }, [state, now, ready, running, at]);

  return <Ctx.Provider value={api}>{children}</Ctx.Provider>;
}
