import type { Lang } from "./i18n";

const FA_DIGITS = "۰۱۲۳۴۵۶۷۸۹";

export const parseRate = (value: string) =>
  parseFloat(
    value.replace(/[۰-۹]/g, (d) => String(FA_DIGITS.indexOf(d))).replace(/[^\d.]/g, "")
  ) || 0;

const MINUTE = 60_000;

/** Whole completed minutes. A job that has run 1:45:37 bills 105 minutes;
 *  the 37 seconds are not charged until the minute completes. This is the
 *  figure the invoice shows as billable time. */
export const billableMinutes = (ms: number) => Math.floor(Math.max(0, ms) / MINUTE);

/** Cost of the billable minutes, worked out from the exact hourly rate and
 *  left unrounded here - buildBill rounds once, at the end - so 105 minutes
 *  at 200,000 an hour is exactly 350,000 and the invoice reproduces by hand. */
export const cost = (ms: number, ratePerHour: number) =>
  (ratePerHour * billableMinutes(ms)) / 60;

/** The hourly rate expressed per minute. Shown on the invoice for reference
 *  only: it is rounded for display and is never what the total is built from. */
export const perMinuteRate = (ratePerHour: number) => ratePerHour / 60;

const faDigits = (s: string) => s.replace(/\d/g, (d) => FA_DIGITS[Number(d)]);

export const money = (value: number, lang: Lang) =>
  lang === "fa"
    ? `${Math.round(value).toLocaleString("fa-IR")} تومان`
    : `$${value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

const pad = (n: number) => String(Math.floor(n)).padStart(2, "0");

export const clockParts = (ms: number, lang: Lang) => {
  const t = Math.floor(ms / 1000);
  const parts = [t / 3600, (t / 60) % 60, t % 60].map(pad).join(":");
  return { text: lang === "fa" ? faDigits(parts) : parts, hasHours: t >= 3600 };
};

export const clock = (ms: number, lang: Lang) => clockParts(ms, lang).text;

export const timeOfDay = (ts: number, lang: Lang) =>
  ts
    ? new Date(ts).toLocaleTimeString(lang === "fa" ? "fa-IR" : "en-US", {
        hour: "2-digit",
        minute: "2-digit",
      })
    : "—";

/** fa-IR resolves to the Persian calendar and Persian digits on its own,
 *  so no date library is needed. */
export const dayDate = (ts: number, lang: Lang) =>
  new Date(ts).toLocaleDateString(lang === "fa" ? "fa-IR" : "en-US", {
    day: "numeric",
    month: lang === "fa" ? "long" : "short",
    year: "numeric",
  });

/** «۲ ساعت و ۹ دقیقه» / "2h 9m". Whole minutes, which is how a person
 *  reads back a day's work; the charge itself still counts seconds. */
export const durationPhrase = (ms: number, lang: Lang) => {
  const total = Math.floor(Math.max(0, ms) / 60_000);
  const hours = Math.floor(total / 60);
  const mins = total % 60;
  const n = (v: number) => v.toLocaleString(lang === "fa" ? "fa-IR" : "en-US");

  if (lang === "en") {
    if (!hours) return `${n(mins)}m`;
    return mins ? `${n(hours)}h ${n(mins)}m` : `${n(hours)}h`;
  }

  const h = `${n(hours)} ساعت`;
  const m = `${n(mins)} دقیقه`;
  if (!hours) return m;
  return mins ? `${h} و ${m}` : h;
};
