import type { Lang } from "./i18n.ts";

const FA_DIGITS = "۰۱۲۳۴۵۶۷۸۹";

/** Accepts Persian or Latin digits, with or without thousands separators. */
export const parseRate = (value: string) =>
  parseFloat(
    value.replace(/[۰-۹]/g, (d) => String(FA_DIGITS.indexOf(d))).replace(/[^\d.]/g, "")
  ) || 0;

/** The one place the charging rule lives: completed minutes only, so a
 *  part-minute bills nothing. Change the rule here and nowhere else. */
export const costOf = (ms: number, ratePerHour: number) =>
  (Math.floor(Math.max(0, ms) / 60_000) * ratePerHour) / 60;

const faDigits = (s: string) => s.replace(/\d/g, (d) => FA_DIGITS[Number(d)]);

const pad = (n: number) => String(Math.floor(n)).padStart(2, "0");

export const clockParts = (ms: number, lang: Lang) => {
  const t = Math.floor(Math.max(0, ms) / 1000);
  const parts = [t / 3600, (t / 60) % 60, t % 60].map(pad).join(":");
  return { text: lang === "fa" ? faDigits(parts) : parts, hasHours: t >= 3600 };
};
