import { test } from "node:test";
import assert from "node:assert/strict";
import { costOf } from "./billing.ts";
import {
  activeMs,
  end,
  initialState,
  isRunning,
  markPaid,
  openInvoice,
  parseState,
  pause,
  pausedMs,
  restart,
  resume,
  setLang,
  setRate,
  shownInvoice,
  start,
  type TimerState,
} from "./timer.ts";

const T0 = 1_700_000_000_000;
const MIN = 60_000;

/** run 10m, pause 5m, run 10m, still running at +25m */
const worked = () => {
  let s = start(initialState, T0);
  s = pause(s, T0 + 10 * MIN);
  s = resume(s, T0 + 15 * MIN);
  return s;
};

// ---------- elapsed maths ----------

test("activeMs sums segments and excludes pauses", () => {
  const s = worked();
  assert.equal(activeMs(s.current!, T0 + 25 * MIN), 20 * MIN);
  assert.equal(pausedMs(s.current!, T0 + 25 * MIN), 5 * MIN);
});

test("an open segment runs to now without any ticks", () => {
  const s = start(initialState, T0);
  assert.equal(activeMs(s.current!, T0 + 9 * 3_600_000), 9 * 3_600_000);
});

test("a future startedAt yields zero, never negative", () => {
  const s = start(initialState, T0);
  assert.equal(activeMs(s.current!, T0 - 60 * MIN), 0);
  assert.equal(pausedMs(s.current!, T0 - 60 * MIN), 0);
});

// ---------- transitions ----------

test("start opens a session with one open segment", () => {
  const s = start(initialState, T0);
  assert.equal(s.current!.segments.length, 1);
  assert.equal(s.current!.segments[0].endedAt, null);
  assert.equal(s.current!.startedAt, T0);
  assert.ok(isRunning(s.current));
});

test("pause closes the open segment; resume opens a new one", () => {
  const s = resume(pause(start(initialState, T0), T0 + MIN), T0 + 2 * MIN);
  assert.equal(s.current!.segments.length, 2);
  assert.equal(s.current!.segments[0].endedAt, T0 + MIN);
  assert.equal(s.current!.segments[1].endedAt, null);
});

test("pause while paused is a no-op", () => {
  const once = pause(start(initialState, T0), T0 + MIN);
  const twice = pause(once, T0 + 2 * MIN);
  assert.deepEqual(twice.current, once.current);
});

test("resume while running adds no segment", () => {
  const once = start(initialState, T0);
  const twice = resume(once, T0 + MIN);
  assert.deepEqual(twice.current, once.current);
});

test("start while a session is live is a no-op", () => {
  const once = start(initialState, T0);
  assert.deepEqual(start(once, T0 + MIN).current, once.current);
});

test("end freezes rate and cost onto the session", () => {
  const s = end(worked(), T0 + 25 * MIN);
  const saved = s.invoices[0].sessions[0];
  assert.equal(s.current, null);
  assert.equal(saved.rate, initialState.rate);
  assert.equal(saved.cost, costOf(20 * MIN, initialState.rate));
  assert.equal(saved.endedAt, T0 + 25 * MIN);
  assert.equal(saved.paid, false);
});

test("end while paused charges only active time", () => {
  const s = end(pause(start(initialState, T0), T0 + 10 * MIN), T0 + 30 * MIN);
  assert.equal(s.invoices[0].sessions[0].cost, costOf(10 * MIN, initialState.rate));
});

test("end twice does not duplicate the session", () => {
  const once = end(start(initialState, T0), T0 + 10 * MIN);
  const twice = end(once, T0 + 20 * MIN);
  assert.equal(twice.invoices[0].sessions.length, 1);
  assert.deepEqual(twice, once);
});

test("end with no live session changes nothing", () => {
  assert.deepEqual(end(initialState, T0), initialState);
});

test("restart discards the live session and keeps saved ones", () => {
  const s = restart(start(end(start(initialState, T0), T0 + 10 * MIN), T0 + 20 * MIN));
  assert.equal(s.current, null);
  assert.equal(s.invoices[0].sessions.length, 1);
});

test("setRate and setLang do not disturb the live session", () => {
  const s = setLang(setRate(start(initialState, T0), 750_000), "en");
  assert.equal(s.rate, 750_000);
  assert.equal(s.lang, "en");
  assert.equal(s.current!.startedAt, T0);
});

// ---------- invoice lifecycle ----------

const ended = (st: TimerState, at: number) => end(start(st, at), at + 10 * MIN);

test("ending the first session mints HW-1024", () => {
  const s = ended(initialState, T0);
  assert.equal(s.invoices.length, 1);
  assert.equal(s.invoices[0].id, "HW-1024");
  assert.equal(s.invoices[0].closedAt, null);
  assert.equal(s.nextInvoiceNo, 1025);
});

test("a second ended session joins the same open invoice", () => {
  const s = ended(ended(initialState, T0), T0 + 60 * MIN);
  assert.equal(s.invoices.length, 1);
  assert.equal(s.invoices[0].sessions.length, 2);
  assert.equal(s.nextInvoiceNo, 1025);
});

test("paying the last unpaid session closes the invoice", () => {
  let s = ended(initialState, T0);
  s = markPaid(s, s.invoices[0].sessions[0].id, T0 + 20 * MIN);
  assert.equal(s.invoices[0].closedAt, T0 + 20 * MIN);
  assert.equal(s.invoices[0].sessions[0].paid, true);
  assert.equal(openInvoice(s), null);
  assert.equal(s.invoices.length, 1, "no empty invoice is minted on close");
});

test("paying one of two sessions leaves the invoice open", () => {
  let s = ended(ended(initialState, T0), T0 + 60 * MIN);
  s = markPaid(s, s.invoices[0].sessions[0].id, T0 + 90 * MIN);
  assert.equal(s.invoices[0].closedAt, null);
  assert.equal(openInvoice(s)!.id, "HW-1024");
});

test("after closing, the next ended session mints HW-1025", () => {
  let s = ended(initialState, T0);
  s = markPaid(s, s.invoices[0].sessions[0].id, T0 + 20 * MIN);
  s = ended(s, T0 + 120 * MIN);
  assert.equal(s.invoices.length, 2);
  assert.equal(s.invoices[1].id, "HW-1025");
  assert.equal(s.invoices[1].closedAt, null);
});

test("no invoice is ever created empty", () => {
  let s = ended(initialState, T0);
  s = markPaid(s, s.invoices[0].sessions[0].id, T0 + 20 * MIN);
  s = restart(start(s, T0 + 30 * MIN));
  s = setRate(s, 100);
  for (const inv of s.invoices) assert.ok(inv.sessions.length > 0, `${inv.id} is empty`);
  assert.equal(s.invoices.length, 1);
});

test("marking an already paid session changes nothing", () => {
  let s = ended(initialState, T0);
  const id = s.invoices[0].sessions[0].id;
  s = markPaid(s, id, T0 + 20 * MIN);
  assert.deepEqual(markPaid(s, id, T0 + 30 * MIN), s);
});

test("shownInvoice prefers the open one, then the newest closed", () => {
  assert.equal(shownInvoice(initialState), null);

  let s = ended(initialState, T0);
  assert.equal(shownInvoice(s)!.id, "HW-1024");

  s = markPaid(s, s.invoices[0].sessions[0].id, T0 + 20 * MIN);
  assert.equal(shownInvoice(s)!.id, "HW-1024");

  s = ended(s, T0 + 120 * MIN);
  assert.equal(shownInvoice(s)!.id, "HW-1025");
});

// ---------- persistence ----------

test("parseState falls back to initialState for null, junk and the old shape", () => {
  assert.deepEqual(parseState(null), initialState);
  assert.deepEqual(parseState("not json"), initialState);
  assert.deepEqual(parseState("[]"), initialState);
  assert.deepEqual(parseState('{"phase":"work","segments":[],"terms":{}}'), initialState);
});

test("parseState restores a state it wrote", () => {
  const s = ended(initialState, T0);
  assert.deepEqual(parseState(JSON.stringify(s)), s);
});

test("parseState fills missing fields from initialState", () => {
  const s = parseState('{"rate":750000,"invoices":[]}');
  assert.equal(s.rate, 750_000);
  assert.equal(s.nextInvoiceNo, initialState.nextInvoiceNo);
  assert.equal(s.lang, initialState.lang);
});
