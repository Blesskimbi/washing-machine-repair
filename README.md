# HYWORK Timer

A work timer that shows the cost as time passes, keeps a history of sessions
grouped into invoices, and stays visible on every page while it runs.
Persian and right-to-left by default, with English available.

## What it does

- **Timer screen** — a full-viewport dial showing elapsed time and the current
  cost, the hourly rate and the billing unit, and one floating bar: History,
  Restart, End, and Pause/Resume.
- **History** — every finished session, filtered by Unpaid and Paid, with start
  and end times, active and paused durations, Jalali dates and costs. The order
  number opens the list of previous invoices.
- **Mini timer** — a pill at the bottom right of every other page, so a running
  timer survives navigating away and coming back.

## How it charges

`cost = completed minutes × hourly rate ÷ 60`

A part-minute bills nothing, which is what the «واحد محاسبه — هر دقیقه» stat
tells the user. The rule lives in one function, `costOf` in `lib/billing.ts`.
Change it there and nowhere else.

Elapsed time is always derived from stored timestamps, never from counting
interval ticks, so a backgrounded tab, a refresh or a sleeping laptop cannot
drift. The interval only re-reads the clock.

## Invoices

At most one invoice is open at a time, and an invoice is never created empty.
Ending a session files it on the open invoice, minting `HW-<n>` if there is
none. When the last unpaid session on an invoice is marked paid, the invoice
closes and moves to previous invoices; the next session ended after that opens
the next number. Marking paid asks for confirmation and cannot be undone.

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000. `/other` is a demo page that exists only to show
the mini timer following you around.

## Checks

```bash
npm run lint       # ESLint, Next core-web-vitals + react-hooks
npm run typecheck  # tsc --noEmit
npm test           # Node's built-in runner over lib/**/*.test.ts
npm run build
```

Tests run on Node 22's native TypeScript stripping — there is no test
dependency. `lib/*.test.ts` covers the billing rule, the elapsed-time maths,
every state transition and the invoice lifecycle.

> ESLint is wired to `@next/eslint-plugin-next` and `eslint-plugin-react-hooks`
> directly rather than through `eslint-config-next`, because that preset pulls
> in typescript-eslint, which refuses to load against this project's
> TypeScript 7. Restore the preset once that support lands.

## Layout of the code

```
app/           routes; layout.tsx mounts the timer state and the mini timer
components/    UI, all plain CSS classes from app/globals.css
lib/billing.ts the cost rule, rate parsing, the clock
lib/timer.ts   state shape, pure transitions, invoice lifecycle, persistence
lib/format.ts  toman, durations, Jalali dates
lib/i18n.ts    the Persian and English string sets
```

Themes are CSS custom properties in `app/globals.css`: edit `--color-*` for
light and `--d-*` for dark. Dark follows the system unless the toggle has set
one explicitly. There is deliberately no pre-paint theme script — React 19
hoists script tags out of the component tree, which desynchronises React from
the DOM and crashes the next render.

## What needs a backend

Everything persists to `localStorage` on one device. Real use needs the server
to record session times (a client clock can be changed), real invoices tied to
real orders, and sync across devices. The sample invoices in
`lib/demoInvoices.ts` are clearly labelled and seeded only on a first run.
