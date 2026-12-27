# HYWORK Timer Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the rejected four-step job-flow prototype with a full-viewport timer screen, an invoice-backed history modal, and a mini timer that survives navigation and refresh.

**Architecture:** Pure timestamp-based state in `lib/timer.ts` (no durations stored, no tick accumulation), owned by a React context mounted once in the root layout so the timer page and the mini timer share it. Persistence is `localStorage` + `BroadcastChannel` for cross-tab sync. All styling is plain CSS through the existing `--color-*` tokens.

**Tech Stack:** Next.js 16.5 App Router, React 19.3, TypeScript 7.1, plain CSS, Vazirmatn. Tests run on Node 22's built-in runner with native type stripping — no test dependency. ESLint + eslint-config-next are the only additions.

**Spec:** `docs/superpowers/specs/2026-12-27-hywork-timer-redesign-design.md`

## Global Constraints

- Branch `timer-redesign`. Commit after every task. **Never push.**
- **Toman only.** No `Currency` type, no USD branch. FA renders `۵۰۰,۰۰۰ تومان`, EN renders `500,000 toman`.
- Persian + RTL is the default; `lang`/`dir` are driven from state.
- **Cost = completed minutes × rate ÷ 60**, in exactly one function (`costOf`). A partial minute bills nothing.
- Elapsed time is always derived from stored timestamps. No interval may accumulate a duration.
- **No pre-paint script and no script inside the React tree** — this caused the `removeChild` crash in commits `e717e1e`/`2563863`. State restores in a post-mount `useEffect`; server and first client paint render the idle state.
- No hard-coded colours in components; add a token if one is missing.
- No new runtime dependencies. Dev additions limited to `eslint`, `eslint-config-next`, `@eslint/eslintrc`.
- Action bar visual order is **History, Restart, End, Pause** left-to-right in both directions.
- Labels are localised: Persian by default, English only when the language is switched.
- `prefers-reduced-motion` respected; tabular digits; visible focus; modal traps focus.

## Review Focus

1. **Clock moves backwards / future timestamp** — a stored `startedAt` ahead of `now` (system clock change, DST, hand-edited storage) must yield `0`, never a negative or `NaN` elapsed. → Task 3.
2. **Throttled tab or sleeping laptop** — after hours with no ticks, elapsed must still be correct on wake, because it is computed from timestamps. → Task 3.
3. **Unusable or corrupt `localStorage`** — private mode, quota errors, hand-edited JSON, or a leftover `hwJob` from the old build must fall back to idle state, never throw. → Task 3 (pure parse) + Task 6 (provider).
4. **Duplicate actions across two tabs** — pause while paused, resume while running, end twice must all be idempotent and must not create stray segments or duplicate sessions. → Task 3.
5. **Paying the last unpaid session** — closes the invoice; the modal must keep rendering it, no empty invoice may be minted, and the next ended session must open `HW-<n+1>`. → Task 3 + Task 9.

---

## File Structure

**Create**

| File | Responsibility |
|---|---|
| `eslint.config.mjs` | Flat config extending `next/core-web-vitals` |
| `lib/billing.ts` *(rewrite)* | `costOf`, `parseRate`, `clockParts` — the money and clock primitives |
| `lib/timer.ts` | State shape, pure transitions, derived selectors, state parsing |
| `lib/format.ts` | Display formatting: toman, duration phrase, Jalali date, time of day |
| `lib/i18n.ts` *(rewrite)* | FA/EN string set |
| `lib/demoInvoices.ts` | Seeded, obviously fake closed invoices |
| `components/TimerProvider.tsx` | Context, persistence, tick, cross-tab sync |
| `components/TimerScreen.tsx` | Screen 1 composition |
| `components/TimerDial.tsx` | The circle |
| `components/StatsRow.tsx` | Rate + unit stats |
| `components/ActionBar.tsx` | Floating pill |
| `components/RateSheet.tsx` | Set hourly rate (idle only) |
| `components/QuietToggles.tsx` | FA/EN + theme |
| `components/HistoryModal.tsx` | Screen 2 shell, tabs, summary |
| `components/SessionCard.tsx` | One session block |
| `components/InvoiceList.tsx` | Past invoices |
| `components/MiniTimer.tsx` | Screen 3 |
| `app/other/page.tsx` | Demo second route |

**Modify** — `package.json`, `tsconfig.json`, `app/layout.tsx`, `app/page.tsx`, `app/globals.css`, `components/icons.tsx`

**Delete** — `components/ServiceTimer.tsx`, `JobCard.tsx`, `StepIndicator.tsx`, `ViewSwitch.tsx`, `OptionsBar.tsx`, `ChargesCard.tsx`, `TermsSheet.tsx`, `BreakdownSheet.tsx`, `PaySheet.tsx`, `TimerRing.tsx`, `useJob.ts`, `lib/job.ts`, `lib/bill.ts`, `lib/demoJob.ts`

---

### Task 1: Tooling — ESLint, scripts, TS config

**Files:**
- Create: `eslint.config.mjs`
- Modify: `package.json`, `tsconfig.json`

**Interfaces:**
- Produces: `npm run lint`, `npm run typecheck`, `npm run test`.

- [ ] **Step 1: Install dev dependencies**

`npm i -D eslint eslint-config-next @eslint/eslintrc`

- [ ] **Step 2: Create `eslint.config.mjs`**

Flat config using `FlatCompat` to extend `"next/core-web-vitals"`. Ignore `.next/`, `node_modules/`, `out/`.

- [ ] **Step 3: Add scripts to `package.json`**

```json
"lint": "eslint .",
"typecheck": "tsc --noEmit",
"test": "node --test --no-warnings lib/"
```

- [ ] **Step 4: Add `"allowImportingTsExtensions": true` to `tsconfig.json` compilerOptions**

Required because Node's runner needs explicit `.ts` import specifiers. Legal only with `noEmit: true`, which is already set.

- [ ] **Step 5: Verify all three commands run**

Run: `npm run lint && npm run typecheck && npm test`
Expected: lint and typecheck pass; `npm test` reports 0 tests (no test files yet), exit 0.

- [ ] **Step 6: Commit**

```bash
git add package.json package-lock.json eslint.config.mjs tsconfig.json
git commit -m "Add ESLint, typecheck and test scripts"
```

---

### Task 2: Billing primitives

**Files:**
- Rewrite: `lib/billing.ts`
- Test: `lib/billing.test.ts`

**Interfaces:**
- Produces:
  - `costOf(ms: number, ratePerHour: number): number`
  - `parseRate(value: string): number`
  - `clockParts(ms: number, lang: Lang): { text: string; hasHours: boolean }`

- [ ] **Step 1: Write the failing tests in `lib/billing.test.ts`**

```ts
test("costOf bills completed minutes only", () => {
  assert.equal(costOf(59_000, 500_000), 0);
  assert.equal(costOf(60_000, 500_000), 500_000 / 60);
  assert.equal(costOf(24 * 60_000 + 28_000, 500_000), 200_000);
});
test("costOf is zero for a zero rate or zero time", () => {
  assert.equal(costOf(0, 500_000), 0);
  assert.equal(costOf(3_600_000, 0), 0);
});
test("parseRate reads Persian and Latin digits and separators", () => {
  assert.equal(parseRate("۵۰۰,۰۰۰"), 500_000);
  assert.equal(parseRate("500000"), 500_000);
  assert.equal(parseRate(""), 0);
  assert.equal(parseRate("abc"), 0);
});
test("clockParts pads and localises", () => {
  assert.equal(clockParts(0, "en").text, "00:00:00");
  assert.equal(clockParts(18_863_000, "en").text, "05:14:23");
  assert.equal(clockParts(18_863_000, "en").hasHours, true);
  assert.equal(clockParts(59_000, "en").hasHours, false);
  assert.equal(clockParts(18_863_000, "fa").text, "۰۵:۱۴:۲۳");
});
```

- [ ] **Step 2: Run to verify failure**

Run: `npm test`
Expected: FAIL — `costOf` is not exported.

- [ ] **Step 3: Rewrite `lib/billing.ts`**

Keep `parseRate` and `clockParts` as they exist today (they already pass). Replace the per-second `cost()` with `costOf` per the Global Constraints formula. Delete `money()` and `timeOfDay()` — `lib/format.ts` owns display formatting from Task 4.

- [ ] **Step 4: Run to verify pass**

Run: `npm test` → Expected: PASS, 4 tests.

- [ ] **Step 5: Commit**

```bash
git add lib/billing.ts lib/billing.test.ts
git commit -m "Bill by completed minutes in one function"
```

---

### Task 3: Timer state and transitions

**Files:**
- Create: `lib/timer.ts`, `lib/timer.test.ts`

**Interfaces:**
- Consumes: `costOf` from `lib/billing.ts`.
- Produces — types `Segment`, `Session`, `Invoice`, `TimerState` exactly as in spec §7.1, plus:
  - `initialState: TimerState` (rate `500_000`, `current: null`, `invoices: []`, `nextInvoiceNo: 1024`, `lang: "fa"`)
  - `activeMs(s: Session, now: number): number`
  - `pausedMs(s: Session, now: number): number`
  - `isRunning(s: Session | null): boolean`
  - `start(st, at): TimerState` · `pause(st, at)` · `resume(st, at)` · `end(st, at)` · `restart(st)` · `markPaid(st, sessionId, at)` · `setRate(st, rate)` · `setLang(st, lang)`
  - `openInvoice(st): Invoice | null` · `shownInvoice(st): Invoice | null` (open, else newest closed, else null)
  - `parseState(raw: string | null): TimerState` (never throws)

- [ ] **Step 1: Write the failing tests in `lib/timer.test.ts`**

```ts
// elapsed maths
test("activeMs sums segments and excludes pauses", …)        // run 10m, pause 5m, run 10m → 20m active, 5m paused
test("an open segment runs to now", …)                        // Review Focus 2: now = start + 9h → 9h, no ticks involved
test("a future startedAt yields zero, never negative", …)     // Review Focus 1
// transitions
test("start opens a session with one open segment", …)
test("pause closes the open segment; resume opens a new one", …)
test("pause while paused is a no-op", …)                      // Review Focus 4
test("resume while running adds no segment", …)               // Review Focus 4
test("end freezes rate and cost onto the session", …)         // cost === costOf(activeMs, rate)
test("end while paused works and charges only active time", …)
test("end twice does not duplicate the session", …)           // Review Focus 4
test("restart discards the live session and keeps saved ones", …)
// invoice lifecycle — Review Focus 5
test("ending the first session mints HW-1024", …)
test("a second ended session joins the same open invoice", …)
test("paying the last unpaid session closes the invoice", …)  // closedAt set, no new invoice
test("after closing, the next ended session mints HW-1025", …)
test("no invoice is ever created empty", …)                   // every invoice has sessions.length > 0
test("shownInvoice falls back to the newest closed invoice", …)
// persistence — Review Focus 3
test("parseState returns initialState for null, junk, and old hwJob shape", …)
```

- [ ] **Step 2: Run to verify failure**

Run: `npm test` → Expected: FAIL — `lib/timer.ts` not found.

- [ ] **Step 3: Implement `lib/timer.ts`**

Pure functions only — no React, no `Date.now()` inside them (callers pass `at`), no storage access. Clamp every duration with `Math.max(0, …)`. Session ids from `crypto.randomUUID()`.

- [ ] **Step 4: Run to verify pass**

Run: `npm test` → Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add lib/timer.ts lib/timer.test.ts
git commit -m "Add timestamp-based timer state and invoice lifecycle"
```

---

### Task 4: Display formatting

**Files:**
- Create: `lib/format.ts`, `lib/format.test.ts`

**Interfaces:**
- Produces:
  - `toman(value: number, lang: Lang): string`
  - `durationPhrase(ms: number, lang: Lang): string` — «۲ ساعت و ۹ دقیقه» / `2h 9m`
  - `jalaliDate(ts: number, lang: Lang): string`
  - `timeOfDay(ts: number, lang: Lang): string`

- [ ] **Step 1: Write the failing tests in `lib/format.test.ts`**

```ts
test("toman renders per language", () => {
  assert.equal(toman(500_000, "fa"), "۵۰۰,۰۰۰ تومان");
  assert.equal(toman(500_000, "en"), "500,000 toman");
});
test("jalaliDate renders the Persian calendar", () => {
  assert.equal(jalaliDate(new Date(2026, 11, 17, 14, 30).getTime(), "fa"), "۲۶ آذر ۱۴۰۵");
});
test("timeOfDay is 24-hour", () => {
  assert.equal(timeOfDay(new Date(2026, 11, 17, 14, 30).getTime(), "fa"), "۱۴:۳۰");
});
test("durationPhrase drops empty units", …)   // 0 → «۰ دقیقه»; 2h0m → «۲ ساعت»
```

- [ ] **Step 2: Run to verify failure** — Run: `npm test`, expect FAIL.

- [ ] **Step 3: Implement `lib/format.ts`** using `Intl.NumberFormat`/`Intl.DateTimeFormat` with `fa-IR` (resolves to the `persian` calendar) and `en-US`. No date library.

- [ ] **Step 4: Run to verify pass** — Run: `npm test`, expect PASS.

- [ ] **Step 5: Commit**

```bash
git add lib/format.ts lib/format.test.ts
git commit -m "Add toman, duration and Jalali date formatting"
```

---

### Task 5: String set

**Files:**
- Rewrite: `lib/i18n.ts`

**Interfaces:**
- Produces: `type Lang = "fa" | "en"`, `type Strings`, `text: Record<Lang, Strings>`.

- [ ] **Step 1: Rewrite `lib/i18n.ts`** with exactly the keys the new screens need, dropping every job-flow string.

Persian copy fixed by the design, verbatim: `elapsed` «زمان سپری‌شده», `currentCost` «هزینه فعلی», `hourlyRate` «نرخ ساعتی», `unit` «واحد محاسبه», `perMinute` «هر دقیقه», `historyTitle` «تاریخچه تایمر», `summary` «خلاصه عملکرد», `totalActive` «کل زمان فعالیت», `totalCost` «مجموع هزینه», `startTime` «ساعت شروع», `endTime` «ساعت پایان», `activeFor` «مدت فعالیت», `pausedFor` «مدت توقف», `cost` «هزینه», plus `history/restart/end/pause/resume/start` («تاریخچه», «شروع مجدد», «پایان», «توقف», «ادامه», «شروع»), `paid`/`unpaid` («پرداخت‌شده»/«پرداخت‌نشده»), confirm copy for End, Restart and Mark-paid, and the two empty states.

- [ ] **Step 2: Verify** — Run: `npm run typecheck`. Expected: errors only in the job-flow files due for deletion in Task 12; none in `lib/`.

- [ ] **Step 3: Commit**

```bash
git add lib/i18n.ts
git commit -m "Replace the string set with the redesign copy"
```

---

### Task 6: Timer provider, persistence and cross-tab sync

**Files:**
- Create: `components/TimerProvider.tsx`
- Modify: `app/layout.tsx`, `app/page.tsx`

**Interfaces:**
- Consumes: everything from `lib/timer.ts`.
- Produces: `<TimerProvider>` and `useTimer(): { state, now, ready, start, pause, resume, end, restart, markPaid, setRate, setLang, session, running, elapsed, cost }`.

- [ ] **Step 1: Implement `components/TimerProvider.tsx`**

`"use client"`. Storage key `hwTimer.v1`. Restore via `parseState(localStorage.getItem(KEY))` inside a post-mount `useEffect`, never during render (Global Constraints). `setInterval(250)` that only sets `now`, started only while a segment is open. On every state change: write storage and `postMessage` on `BroadcastChannel("hywork-timer")` tagged with a module-level tab id; ignore echoes of your own id; also listen for `storage` events as a fallback. Every storage call wrapped in `try/catch`.

- [ ] **Step 2: Mount it in `app/layout.tsx`** wrapping `{children}`, keeping the existing `translate="no"`, `suppressHydrationWarning` and the comments explaining why there is no script.

- [ ] **Step 3: Temporarily render raw state in `app/page.tsx`** — elapsed, cost, running, invoice count, and start/pause/resume/end buttons. Unstyled. This exists to prove the engine before any CSS.

- [ ] **Step 4: Verify by hand** — Run: `npm run dev`, then: start; refresh mid-run and confirm elapsed continues; open a second tab and confirm a pause in one appears in the other; close both tabs, reopen, confirm it is still running.

- [ ] **Step 5: Commit**

```bash
git add components/TimerProvider.tsx app/layout.tsx app/page.tsx
git commit -m "Mount timer state in the root layout with cross-tab sync"
```

---

### Task 7: Timer screen — layout, dial, stats, action bar

**Files:**
- Create: `components/TimerScreen.tsx`, `TimerDial.tsx`, `StatsRow.tsx`, `ActionBar.tsx`, `QuietToggles.tsx`
- Modify: `app/page.tsx`, `app/globals.css`, `components/icons.tsx`

**Interfaces:**
- Consumes: `useTimer()`, `clockParts`, `toman`, `text`.
- Produces: `<TimerScreen/>` as the whole of `app/page.tsx`.

- [ ] **Step 1: Rework the layout rules in `app/globals.css`**

Delete `body { padding: 16px }` and `main { max-width: 440px }` — these produced the rejected layout. Add the navy-black dark background token and its light counterpart. Delete the `.steps`, `.viewswitch`, `.job*`, `.ring`, `.glow`, `.face*`, `.bar*` rule blocks belonging to the old screen.

- [ ] **Step 2: Add `History` and `Restart` outline icons to `components/icons.tsx`**, matching the mockup's weight; delete `WashingMachine`, `Tag`, `Undo`, `Receipt`.

- [ ] **Step 3: Build the five components**

`TimerDial` — circle sized `clamp(220px, 26vw, 340px)` with a soft outer ring: label, `HH:MM:SS`, thin divider, label, cost. `aria-live="off"` on the clock. `StatsRow` — two plain boxless stats, rate on the right, unit on the left, side by side down to 390px; the rate is a button, enabled only when idle. `ActionBar` — one floating pill, `direction: ltr` on the container to hold visual order in RTL, Pause/Resume in a darker inner pill, per-state enablement exactly as spec §7.3's table. `QuietToggles` — FA/EN and theme, small and low-contrast, top corner. `TimerScreen` composes them full-viewport (`100dvh`).

- [ ] **Step 4: Verify** — Run: `npm run dev` at 1440×900 and 390×844. Confirm no narrow column, stats stay side by side, bar spans the width with safe-area padding at 390px, and the bar reads History→Restart→End→Pause left-to-right in Persian.

- [ ] **Step 5: Commit**

```bash
git add app/page.tsx app/globals.css components/
git commit -m "Build the full-viewport timer screen"
```

---

### Task 8: Rate sheet and confirmations

**Files:**
- Create: `components/RateSheet.tsx`
- Modify: `components/TimerScreen.tsx`

**Interfaces:**
- Consumes: `Sheet`, `ConfirmSheet`, `parseRate`, `setRate`, `end`, `restart`.

- [ ] **Step 1: Build `RateSheet`** — one numeric field on the existing `Sheet`, accepting Persian and Latin digits via `parseRate`, `data-autofocus` on the input. Opens only when idle.

- [ ] **Step 2: Wire End and Restart to `ConfirmSheet`** — End shows the amount about to be billed, captured when the sheet opens so the figure shown is the figure saved. Restart warns the current session will be discarded.

- [ ] **Step 3: Verify by hand** — set a rate in Persian digits; confirm it sticks across refresh; End shows the right figure and saves; Restart discards and returns to zero; Escape and backdrop close both sheets.

- [ ] **Step 4: Commit**

```bash
git add components/RateSheet.tsx components/TimerScreen.tsx
git commit -m "Add rate editing and End/Restart confirmations"
```

---

### Task 9: History modal

**Files:**
- Create: `components/HistoryModal.tsx`, `SessionCard.tsx`, `InvoiceList.tsx`, `lib/demoInvoices.ts`
- Modify: `components/TimerScreen.tsx`, `components/TimerProvider.tsx`

**Interfaces:**
- Consumes: `shownInvoice`, `markPaid`, `activeMs`, `pausedMs`, formatters, `Sheet`, `ConfirmSheet`.

- [ ] **Step 1: Write `lib/demoInvoices.ts`** — two or three closed invoices with `demo: true`, dated before today, numbered below 1024 so they never collide with minted ones. Seeded by the provider only on a first run with no stored state.

- [ ] **Step 2: Build `SessionCard`** — row 1 «ساعت شروع», «ساعت پایان», Jalali date at far left; row 2 «مدت فعالیت», «مدت توقف»; divider; «هزینه» right, amount left. Unpaid cards carry a mark-paid button.

- [ ] **Step 3: Build `HistoryModal`** on `Sheet` — Unpaid/Paid segmented toggle top right (Unpaid left), title, subtitle whose order number is a button opening `InvoiceList`, «خلاصه عملکرد» totals **reflecting the selected tab**, then the session list. Full screen at 390px.

- [ ] **Step 4: Add the mark-paid confirmation** — a `ConfirmSheet` stating it cannot be undone, and additionally warning when this is the last unpaid session and will close the invoice.

- [ ] **Step 5: Build `InvoiceList` and both empty states** — no sessions in this tab, and no invoices at all.

- [ ] **Step 6: Verify by hand — Review Focus 5** — mark sessions paid one at a time; on the last one confirm the invoice closes, appears under past invoices, no empty invoice is created, and the modal still renders. Then End a new session and confirm it mints the next number.

- [ ] **Step 7: Commit**

```bash
git add components/HistoryModal.tsx components/SessionCard.tsx components/InvoiceList.tsx lib/demoInvoices.ts components/
git commit -m "Add the invoice-backed history modal"
```

---

### Task 10: Mini timer

**Files:**
- Create: `components/MiniTimer.tsx`, `app/other/page.tsx`
- Modify: `app/layout.tsx`, `app/globals.css`

- [ ] **Step 1: Build `MiniTimer`** — fixed pill bottom right: elapsed time, round play button, pause button, both always present with the inapplicable one dimmed and disabled. Hidden when idle and, via `usePathname()`, on `/`. Clicking the time navigates to `/`. Safe-area padding; offset held in one CSS custom property; `z-index` below modals.

- [ ] **Step 2: Mount it in `app/layout.tsx`** inside the provider, after `{children}`.

- [ ] **Step 3: Create `app/other/page.tsx`** — a minimal page reading «صفحه دیگر» / "other page", with a link back.

- [ ] **Step 4: Verify by hand** — start the timer, navigate to `/other`, confirm the pill appears and keeps counting; refresh there and confirm it survives; click the time and land back on the timer; confirm the pill is hidden on `/` and when idle.

- [ ] **Step 5: Commit**

```bash
git add components/MiniTimer.tsx app/other/page.tsx app/layout.tsx app/globals.css
git commit -m "Add the persistent mini timer"
```

---

### Task 11: Light theme, motion and accessibility

**Files:**
- Modify: `app/globals.css`

- [ ] **Step 1: Complete the light palette** for every token the new screens use, checking the dial, stats, pill bar, modal and mini timer at 1440×900.

- [ ] **Step 2: Add the transitions** — modal fade/rise, mini-timer slide-in, `:active` press feedback.

- [ ] **Step 3: Extend the existing `prefers-reduced-motion` block** to cover every new animation, and confirm focus rings are visible on all new controls.

- [ ] **Step 4: Verify** — tab through the timer screen and the open modal; confirm focus stays trapped in the modal; toggle the theme and the language.

- [ ] **Step 5: Commit**

```bash
git add app/globals.css
git commit -m "Finish the light theme, motion and focus states"
```

---

### Task 12: Remove the job flow

**Files:**
- Delete: `components/ServiceTimer.tsx`, `JobCard.tsx`, `StepIndicator.tsx`, `ViewSwitch.tsx`, `OptionsBar.tsx`, `ChargesCard.tsx`, `TermsSheet.tsx`, `BreakdownSheet.tsx`, `PaySheet.tsx`, `TimerRing.tsx`, `useJob.ts`, `lib/job.ts`, `lib/bill.ts`, `lib/demoJob.ts`
- Modify: `app/globals.css` (any remaining orphaned rules), `README.md`

- [ ] **Step 1: Delete the files** listed above.

- [ ] **Step 2: Grep for references** — Run: `grep -rn "useJob\|ServiceTimer\|buildBill\|demoJob\|termsInForce" app components lib`. Expected: no matches.

- [ ] **Step 3: Update `README.md`** to describe the timer, history and mini timer, and the `lint`/`typecheck`/`test` scripts.

- [ ] **Step 4: Verify** — Run: `npm run lint && npm run typecheck && npm test && npm run build`. Expected: all pass.

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "Remove the four-step job flow"
```

---

### Task 13: Verification and handoff

- [ ] **Step 1: Full check** — Run: `npm run lint && npm run typecheck && npm test && npm run build`. Record the output.

- [ ] **Step 2: Manual test pass** — start, pause, resume, restart, end, mark paid, open a past invoice, navigate away and back, hard refresh mid-session, two tabs side by side, both themes, both languages, both empty states.

- [ ] **Step 3: Screenshots** — `npm run dev`, then capture the timer screen, the history modal and the mini timer at **1440×900** and **390×844** via the Chrome extension on `localhost:3000`.

- [ ] **Step 4: Write the handoff** — differences from the design, anything untested, assumptions, and what needs a backend (server-recorded time, real invoices tied to real orders, cross-device sync).

- [ ] **Step 5: Final commit**

```bash
git add -A && git commit -m "Add redesign screenshots and handoff notes"
```
