"use client";
import { useTimer } from "@/components/TimerProvider";

// Temporary debug view: proves the engine before any styling exists.
export default function Page() {
  const t = useTimer();
  return (
    <main style={{ padding: 20, fontFamily: "monospace" }}>
      <p>ready: {String(t.ready)} · running: {String(t.running)}</p>
      <p>elapsed ms: {t.elapsed}</p>
      <p>cost: {t.cost}</p>
      <p>invoices: {t.state.invoices.length}</p>
      <p>open sessions: {t.state.invoices.map((i) => `${i.id}:${i.sessions.length}${i.closedAt ? "(closed)" : "(open)"}`).join(" ")}</p>
      <button onClick={t.start}>start</button>
      <button onClick={t.pause}>pause</button>
      <button onClick={t.resume}>resume</button>
      <button onClick={() => t.end(Date.now())}>end</button>
      <button onClick={t.restart}>restart</button>
    </main>
  );
}
