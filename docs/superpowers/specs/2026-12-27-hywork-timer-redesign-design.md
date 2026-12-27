# HYWORK timer redesign — design

**Date:** 2026-12-27
**Branch:** `timer-redesign` (no pushing)
**Source of truth:** `timer-spec/TIMER_SPEC.md` + the five images in `timer-spec/design/`

---

## 1. Intent and why

The current build is a four-step job-flow prototype (agree → work → review → paid) rendered
as a 440px column centred in a wide dark page. The client rejected it: `rejected-current-ui.png`
is scribbled over the empty left and right thirds. The prototype also answers a question nobody
asked — it models negotiating a price with a customer — while leaving the two things the client
actually asked for unbuilt.

The client wants two things:

1. **A technician can look back at hours worked, by invoice.** Right now a finished job is
   overwritten by the next one. Nothing is recoverable.
2. **A running timer follows you around the site.** Start it, browse elsewhere, come back —
   it is still running, still visible, still correct. A graphic designer should never have to
   keep one tab parked on the timer page to keep billing.

Underneath both: **the clock must be trustworthy.** It is attached to money. Time is derived
from stored timestamps, never from counting interval ticks, so a throttled background tab, a
refresh, or a sleeping laptop cannot silently under- or over-bill.

So this is a redesign *and* a re-scope: a full-viewport timer screen, a history modal backed by
invoices, and a persistent mini timer.

## 2. Goals

- A timer screen that fills the viewport and matches `1-timer-screen.jpg` closely in dark mode,
  with a light theme given equal care through the existing tokens.
- Session history grouped into invoices, filterable Paid/Unpaid, with Jalali dates
  (`2-history-modal.jpg`).
- A mini timer mounted once in the root layout, surviving navigation and refresh
  (`3-mini-timer.png`).
- Elapsed time and cost that survive refresh, tab close/reopen, and stay in step across
  open tabs.
- Persian + RTL by default, toman only, with the existing FA/EN handling intact.
- Lint, typecheck and build all pass — including lint, which currently has nothing to run.

## 3. Non-goals

- Any backend. No API routes, no database, no auth. Nothing in the repo offers one and the
  spec says not to invent endpoints.
- Sync across devices or users. Cross-*tab* sync yes; cross-device no.
- Keeping the four-step job flow, the customer/technician role switch, call-out fees, minimum
  charges, parts, or the payment-method sheet.
- Multiple concurrent timers, or timers for more than one order at once.
- Any feature not in `TIMER_SPEC.md`. The spec closes with "Add no features beyond this spec."

## 4. Anti-goals

Things that would make this a failure even if it technically worked:

- **A narrow column on a wide screen.** This is the specific thing that got rejected. The timer
  screen must use the viewport.
- **A timer that lies.** Any drift between displayed time and real elapsed time, or a cost that
  disagrees with the stated formula, is worse than no timer.
- **A mini timer that resets on navigation**, or that covers navigation, chat widgets or buttons.
- **A hydration crash.** The repo has a history of `removeChild: the node to be removed is not
  a child of this node` (commits `e717e1e`, `2563863`), caused by pre-paint scripts hoisted out
  of the React tree and by browser page-translation rewriting Persian text nodes. The mitigations
  in `app/layout.tsx` and `useTheme.ts` are load-bearing and must survive this rewrite.
- **Light mode as an afterthought.** The mockups are dark; the spec explicitly asks for the light
  theme to get the same care.

## 5. Constraints

**From the repository (verified, not assumed):**

| Area | Reality |
|---|---|
| Framework | Next.js 16.5 App Router, React 19.3, TypeScript 7.1 |
| Styling | Hand-written plain CSS in `app/globals.css` (848 lines). No Tailwind, no CSS modules, no UI library |
| Routing | **One route.** `app/page.tsx` → `<ServiceTimer/>`. No nav, no other pages |
| Backend | **None.** No API routes, no auth, no database, no fetch calls anywhere |
| Invoices / orders / timer API | **Do not exist.** Not in code, not in git history. Must be invented client-side |
| Persistence | `localStorage`, key `hwJob` |
| Themes | `--color-*` tokens on `:root`; dark via `prefers-color-scheme` plus a `[data-theme]` override. No pre-paint script, by design |
| RTL | `<html dir>` set in layout, flipped by the language toggle |
| Fonts | Vazirmatn, loaded via `vazirmatn/Vazirmatn-font-face.css` |
| Lint | **No ESLint installed, no lint script.** `npx tsc --noEmit` passes clean today |

**From the spec:**

- Desktop-first (the mockup is a MacBook Air frame); scale with the viewport; 390px must fill
  the screen with stats side by side and a full-screen modal.
- `prefers-reduced-motion` respected, tabular digits, visible focus, modal traps focus.
- Cost lives in exactly one function so the rule is cheap to change.

**Decided with the client in brainstorming:**

- Approach A — delete the four-step flow; git history is the backup.
- Language and theme toggles stay, small and quiet in a top corner.
- Seed a few clearly fake demo invoices, *and* build a proper empty state.
- Add ESLint + `eslint-config-next`, plus `lint` and `typecheck` scripts.
- Screenshots via the Chrome extension against `localhost:3000`.
- **Toman only.** Remove the USD default and the dual-currency machinery.
- The mockup numbers are sample data; follow the formula, not the pixels.

## 6. Approaches considered

**A — Clean rebuild. ← chosen**
New `TimerScreen`, `HistoryModal`, `MiniTimer`, `RateSheet`, backed by a new timer store mounted
in the root layout. Keep the genuinely reusable pieces (`Sheet.tsx`'s focus trap, `ConfirmSheet`,
icons, the token block, the timestamp-based elapsed-time maths). Delete the job-flow components
and their state outright.
*Trades off:* the four-step flow is gone from the working tree. Recoverable from git (`main`).
*Why chosen:* the spec removes the step indicator, role switch, job card, segmented glow ring and
footnote, and replaces the four-phase model with idle/running/paused + sessions + invoices. Under
approach B those removals become a growing pile of `false &&` conditionals guarding ~1,200 lines
that can never run, with two competing state models side by side — exactly the kind of thing that
produces a bug where the timer disagrees with the invoice.

**B — Redesign in place.** Keep the phase machine, hide what the spec forbids. Faster to revert,
but leaves dead code and two sources of truth. Rejected above.

**C — Fresh Next.js project, port the good parts.** Rejected: throws away the token system, the
hydration fixes that were earned the hard way, the RTL setup and the Vazirmatn wiring, for no
benefit the client can see.

## 7. The design

### 7.1 Data model — `lib/timer.ts`

All times are `Date.now()` epoch milliseconds. A session is a list of work stretches; the gaps
between them are the pauses. Nothing stores a duration.

```ts
type Segment = { startedAt: number; endedAt: number | null };   // null = still open

type Session = {
  id: string;
  segments: Segment[];        // gaps between segments are pause time
  startedAt: number;          // first segment start  → «ساعت شروع»
  endedAt: number;            // when End was pressed → «ساعت پایان»
  rate: number;               // toman/hour, frozen at End
  cost: number;               // frozen at End, so history never shifts
  paid: boolean;
};

type Invoice = {
  id: string;                 // e.g. "HW-1024"
  createdAt: number;          // when its first session was saved
  closedAt: number | null;    // null = open; set when every session is paid
  sessions: Session[];        // never empty — an invoice is born with a session
  demo?: boolean;             // seeded sample data, labelled in the UI
};

type TimerState = {
  rate: number;               // current hourly rate in toman
  current: Session | null;    // live session, not yet saved to an invoice
  invoices: Invoice[];        // open one (if any) + closed ones, newest last
  nextInvoiceNo: number;      // starts at 1024 → "HW-1024"
  lang: "fa" | "en";
};
```

Derived, never stored:

- `activeMs(session, now)` — sum of segment durations; an open segment runs to `now`.
- `pausedMs(session, now)` — `(now or endedAt) − startedAt − activeMs`. This is «مدت توقف».
- `isRunning(session)` — any segment with `endedAt === null`.

**The one cost function** (`lib/billing.ts`, replacing the current per-second `cost()`):

```ts
/** Completed minutes only. Change the rule here and nowhere else. */
export const costOf = (ms: number, ratePerHour: number) =>
  Math.floor(ms / 60_000) * ratePerHour / 60;
```

A partial minute bills nothing, so the on-screen cost steps once a minute rather than
sliding. That is what «واحد محاسبه — هر دقیقه» tells the user, and it is why the stat exists.

*Note on the mockups:* `05:14:23` beside ۲۰۵,۰۰۰ تومان at ۵۰۰,۰۰۰/hr does not satisfy this
formula (314 minutes would be ۲,۶۱۶,۶۶۷), and screen 2's summary does not equal the sum of its
two session cards. Client confirmed these are sample values. The formula wins.

### 7.2 State ownership — `components/TimerProvider.tsx`

A React context provider mounted **once in `app/layout.tsx`**, wrapping `{children}` so the
timer page and the mini timer read the same state and navigation cannot reset it.

Responsibilities:

- Hold `TimerState`; expose `start, pause, resume, end, restart, markPaid, setRate, toggleLang`.
- **Persist** to `localStorage` under a new key `hwTimer.v1`. New key, new shape — a `hwJob`
  saved by the old build is ignored rather than merged into nonsense. (The old build set that
  precedent in `useJob.ts` and it was the right call.)
- **Hydration safety:** render the idle/zero state on the server and on first client paint, then
  restore from storage in a `useEffect` after mount, exactly as `useJob.ts` does today. No script
  in the React tree. This is non-negotiable given the crash history.
- **Tick** with `setInterval(…, 250)` **only while a segment is open**, and only to re-read
  `Date.now()`. The interval never accumulates anything.
- **Cross-tab sync:** on every state write, post to a `BroadcastChannel("hywork-timer")` tagged
  with a per-tab id; also listen for the `storage` event as a fallback for browsers where the
  channel is unavailable. Incoming messages replace local state; the tab id prevents echo loops.
  Because state is just timestamps, two tabs converge to the same elapsed time on their own —
  the sync only propagates *actions* (a pause in tab A reaching tab B).

### 7.3 Screen 1 — timer page (`app/page.tsx` → `components/TimerScreen.tsx`)

Full viewport (`100dvh`), very dark navy-black, no card, no max-width. `body { padding: 16px }`
and `main { max-width: 440px }` in `globals.css` are the direct cause of the rejected layout and
both go.

```
┌──────────────────────────────────────────────────────────┐
│                                      [فا/EN]  [☾]        │  ← quiet toggles
│                                                          │
│                      ╭──────────╮                        │
│                   ╭──┤ زمان سپری‌شده ├──╮                  │  ← soft outer ring
│                   │  │  05:14:23  │  │                   │
│                   │  ├──────────┤  │                     │  ← thin divider
│                   │  │ هزینه فعلی  │  │                   │
│                   ╰──┤ ۲۰۵,۰۰۰ تومان├──╯                  │
│                      ╰──────────╯                        │
│                                                          │
│     واحد محاسبه                        نرخ ساعتی          │  ← plain stats, no boxes
│      هر دقیقه                      ۵۰۰,۰۰۰ تومان ‹tap›    │
│                                                          │
│        ╭───────────────────────────────────────╮         │
│        │ ◷ History  ↻ Restart  ▢ End │ ‖ Pause ││         │  ← floating pill
│        ╰───────────────────────────────────────╯         │
└──────────────────────────────────────────────────────────┘
```

- **Dial** (`components/TimerDial.tsx`): a plain circle with a soft outer ring and a faint glow.
  Size `clamp(220px, 26vw, 340px)`. Deliberately **not** the 60-segment tick ring from round 1 —
  the spec removes it. Inside: label «زمان سپری‌شده», `HH:MM:SS` in tabular digits, a thin
  divider, label «هزینه فعلی», the toman amount.
- **Stats row**: two plain stats, no boxes. Right «نرخ ساعتی», left «واحد محاسبه / هر دقیقه».
  They stay side by side at 390px. Tapping the rate opens `RateSheet` — **enabled only when
  idle**, since the spec freezes the rate once a job starts.
- **Action bar** (`components/ActionBar.tsx`): one floating pill, bottom centre.
  Order **History, Restart, End, Pause** left-to-right, held in RTL by setting `direction: ltr`
  on the pill container only (text inside each item inherits its own direction). Pause/Resume
  sits in a darker inner pill. Outline icons.
- **Per state:**

| State | History | Restart | End | Right item |
|---|---|---|---|---|
| Idle | enabled | disabled | disabled | **Start** |
| Running | enabled | enabled | enabled | **Pause** |
| Paused | enabled | enabled | enabled | **Resume** |

- **End** → `ConfirmSheet` → closes the session, freezes `rate` and `cost`, appends it to the
  current invoice as **Unpaid**.
- **Restart** → `ConfirmSheet` → discards the in-progress session only. Saved sessions are never
  touched. Returns to idle at zero.
- Removed per spec: step indicator, role switch, job card, segmented tick ring, footnote.

### 7.4 Screen 2 — history modal (`components/HistoryModal.tsx`)

Built on the existing `Sheet.tsx`, whose focus trap, Escape handling, backdrop click and body
scroll lock already meet the spec. Full-screen at 390px.

- Top right: segmented toggle, **Unpaid left, Paid right**.
- Title «تاریخچه تایمر», subtitle «Timer History · سفارش #HW-1024».
- «خلاصه عملکرد»: right «کل زمان فعالیت» (e.g. «۲ ساعت و ۹ دقیقه»), left «مجموع هزینه».
  **These totals reflect the selected tab**, not all sessions (client-approved assumption).
- One `SessionCard` per session:
  - row 1: «ساعت شروع», «ساعت پایان», Jalali date at far left
  - row 2: «مدت فعالیت», «مدت توقف»
  - divider, «هزینه» right, amount left
  - an Unpaid session carries a "mark paid" affordance, which confirms before acting; `paid` is
    per session, per the spec's "a session can be marked paid".
- Scrolls inside the modal.
- **Previous invoices:** the order number in the subtitle is a button; it opens
  `InvoiceList` — a simple list of past invoices. Choosing one shows that invoice's sessions and
  totals in the same modal, with a way back.
- **Empty states**, both required by the spec and both reachable in this build: no sessions in
  the selected tab, and no previous invoices.

**Dates and times** use `Intl.DateTimeFormat`. Verified on this machine (Node 22):
`new Intl.DateTimeFormat("fa-IR", {day:"numeric",month:"long",year:"numeric"})` resolves to the
`persian` calendar and renders `۲۶ آذر ۱۴۰۵`; the time formatter gives `۱۴:۳۰`. Both match the
mockup exactly. **No date dependency is needed.** English falls back to the Gregorian `en-US`
format.

### 7.5 Screen 3 — mini timer (`components/MiniTimer.tsx`)

Fixed pill at bottom right: elapsed time, a round play button, a pause button.

- Mounted in `app/layout.tsx` inside the provider, so navigation never remounts it.
- Visible only when a session is running or paused. Hidden when idle, and hidden on the timer
  page itself (via `usePathname()`).
- Clicking the time navigates to the timer page.
- Positioned with `env(safe-area-inset-*)` padding and a `z-index` chosen to sit under modals.
  There is no existing nav or chat widget to collide with today; the offset is kept in one CSS
  custom property so it is a one-line change when there is.
- **`app/other/page.tsx`** — a minimal second route reading "other page", matching
  `3-mini-timer.png`. It exists so the cross-page requirement is demonstrable and testable at
  all; the repo has only one route today.

### 7.6 Theming, language, layout

- New **navy-black** background token for dark (the current `--d-bg-primary` is a neutral
  `#0b0b0c`; the design reads closer to `#0a0e14`). Exact value tuned against the mockup during
  implementation and recorded in the handoff.
- Light theme gets matching treatment through the same `--color-*` tokens. No hard-coded colours
  in components.
- **Quiet toggles** (`components/QuietToggles.tsx`): FA/EN and light/dark, small and low-contrast
  in a top corner, not competing with the dial. The mockup shows no top bar; this is the
  client-approved compromise that keeps the project's language handling reachable.
- Persian/RTL default preserved; `dir` and `lang` continue to be set from state.
- **Toman only.** The `Currency` type, the USD branch in `amount()`, and the per-currency `Record`
  shapes in `Terms` all go. Amounts render as `۵۰۰,۰۰۰ تومان` in FA and `500,000 toman` in EN.

### 7.7 Motion and accessibility

Modal fade/rise and mini-timer slide-in, gentle press feedback (`:active` scale), tabular digits
everywhere, visible focus rings, `aria-live="off"` on the ticking clock so screen readers are not
spammed every 250ms, labelled icon buttons, and a `prefers-reduced-motion` block that disables
transitions. The existing reduced-motion block at the end of `globals.css` is extended, not
replaced.

### 7.8 Behaviour details a builder will hit

- **The first minute costs nothing.** With `costOf` billing completed minutes only, the dial
  shows «۰ تومان» until 01:00 and then steps to one minute's worth. This is the formula working,
  not a bug; the «هر دقیقه» stat is what explains it to the user. Do not smooth it.
- **Invoice lifecycle.** At most one invoice is open at a time, and **an empty invoice is never
  created**:
  - Ending a session appends it to the open invoice. If there is no open invoice, one is created
    at that moment with id `HW-${nextInvoiceNo++}` (counter starts at 1024) and the session
    becomes its first.
  - When the last Unpaid session in the open invoice is marked paid, the invoice **closes**
    (`closedAt = Date.now()`) and becomes a past invoice. No invoice is open again until the next
    session ends, which mints the next number.
  - So the number only advances when there is real work to put under it, and a user who pays
    everything off is left with no open invoice rather than an empty one.
  - The history modal shows the open invoice if there is one, otherwise the most recently closed
    one, otherwise the no-invoices empty state. Seeded demo invoices are all closed.
- **Marking paid asks first, and is one-way.** An Unpaid session can be marked paid via a
  `ConfirmSheet`; there is no un-pay. The spec grants only "a session can be marked paid", and a
  reversible money state with no audit trail and no backend is worse than none — so the
  confirmation carries that weight, and warns when this payment will also close the invoice.
- **The mini timer shows both buttons at once**, as in `3-mini-timer.png` — a round play and a
  pause. Whichever applies to the current state is active; the other is dimmed and disabled,
  rather than the pair collapsing into one toggle. That keeps the pill's width stable so it does
  not jitter when the state changes.
- **End works while paused**, not only while running. After End, the screen returns to idle at
  zero, ready for the next session.

### 7.9 File plan

**Add**

```
lib/timer.ts                      state shape + pure transitions
lib/format.ts                     clock, duration, toman, Jalali date, time of day
lib/demoInvoices.ts               seeded fake invoices (demo: true)
components/TimerProvider.tsx      context, persistence, tick, cross-tab sync
components/TimerScreen.tsx        screen 1
components/TimerDial.tsx          the circle
components/StatsRow.tsx           rate + unit stats
components/ActionBar.tsx          floating pill
components/HistoryModal.tsx       screen 2
components/SessionCard.tsx        one session row-block
components/InvoiceList.tsx        previous invoices
components/MiniTimer.tsx          screen 3
components/RateSheet.tsx          set hourly rate (idle only)
components/QuietToggles.tsx       FA/EN + theme
app/other/page.tsx                demo second route
eslint.config.mjs                 flat config, eslint-config-next
```

**Keep** — `components/Sheet.tsx`, `components/ConfirmSheet.tsx`, `components/useTheme.ts`,
`app/error.tsx`, `app/icon.svg`, `components/icons.tsx` (trim unused, add History / Restart /
Close icons to match the mockup).

**Rewrite** — `app/page.tsx`, `app/layout.tsx` (mount provider + mini timer), `app/globals.css`,
`lib/i18n.ts` (new string set, FA + EN), `lib/billing.ts` (keep `parseRate` and `clockParts`,
replace `cost` with `costOf`, drop `money`).

**Delete** — `components/ServiceTimer.tsx`, `JobCard.tsx`, `StepIndicator.tsx`, `ViewSwitch.tsx`,
`OptionsBar.tsx`, `ChargesCard.tsx`, `TermsSheet.tsx`, `BreakdownSheet.tsx`, `PaySheet.tsx`,
`TimerRing.tsx`, `useJob.ts`, `lib/job.ts`, `lib/bill.ts`, `lib/demoJob.ts`.

**Tooling** — add `eslint`, `eslint-config-next`, `@eslint/eslintrc` as devDependencies, and
`"lint": "eslint ."` and `"typecheck": "tsc --noEmit"` to `package.json`.

### 7.10 Build order

1. `lib/timer.ts`, `lib/billing.ts` (`costOf`), `lib/format.ts` — the maths, no UI.
2. ESLint + scripts, so every later step is checked.
3. `TimerProvider` + layout mounting; verify persistence, refresh and two-tab sync with a
   throwaway debug render before any styling exists.
4. `TimerScreen` + dial + stats + action bar; full-viewport CSS rework.
5. `RateSheet`, `ConfirmSheet` wiring for End and Restart.
6. `lib/demoInvoices.ts`, `HistoryModal`, `SessionCard`, `InvoiceList`, empty states.
7. `MiniTimer` + `app/other/page.tsx`.
8. Light theme pass, motion, reduced-motion, focus.
9. Delete the dead job-flow files; lint, typecheck, build.
10. Screenshots at 1440×900 and 390×844 via Chrome on `localhost:3000`; compare with the design
    and list every difference.

## 8. What's left to the builder

Judgement calls that do not change what gets built, settled during implementation:

- Exact hex values for the navy-black background and the dial's ring/glow, tuned by eye against
  `1-timer-screen.jpg`, then written down in the handoff.
- Dial sizing curve across the 390px → 1440px range beyond the `clamp()` starting point.
- Internal component boundaries if a file grows awkward.
- Shape of the demo invoice data, as long as it is obviously fake and marked `demo: true`.
- SVG paths for the new History and Restart icons, matching the mockup's outline weight.

## 9. Calls I made — please check these while reading

1. **Action-bar labels are localised** — client-confirmed. Persian reads «تاریخچه / شروع مجدد /
   پایان / توقف»; the English words in the mockup appear only when the language is switched to
   English. The mockup was drawn in English; it is not an instruction to ship English labels in a
   Persian-first UI.
2. **The rate is editable only when idle.** The spec says "Idle: … rate can be set by tapping it"
   and the earlier brief froze the rate once a job starts; charging a session at a rate that
   changed halfway through would make the history untrustworthy.
3. **Cost is frozen into the session at End**, rather than recomputed from the rate each render.
   Otherwise changing your rate next week would silently rewrite last week's invoices.
4. **A new storage key `hwTimer.v1`**; old `hwJob` data is ignored, not migrated. The shapes have
   nothing in common.
5. **`app/other/page.tsx` is a throwaway demo route**, not a feature. Without a second route the
   central requirement cannot be demonstrated or tested.

## 10. Definition of done

- `npm run lint`, `npm run typecheck` and `npm run build` all pass.
- Screenshots at 1440×900 and 390×844, compared against the design, **with differences listed**.
- Manually tested: start, pause, resume, restart, end, mark paid, open a past invoice, navigate
  away and back, hard refresh mid-session, two tabs side by side, both themes, both languages,
  and both empty states.
- A written list of assumptions and of what needs a backend: server-recorded time (a client clock
  can be changed by the user), real invoices tied to real orders, and sync across devices.
