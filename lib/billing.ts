import type { Lang } from "./i18n";

const FA_DIGITS = "۰۱۲۳۴۵۶۷۸۹";

export const parseRate = (value: string) =>
  parseFloat(
    value.replace(/[۰-۹]/g, (d) => String(FA_DIGITS.indexOf(d))).replace(/[^\d.]/g, "")
  ) || 0;

export const cost = (ms: number, ratePerHour: number) =>
  (ratePerHour * Math.floor(ms / 1000)) / 3600;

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
