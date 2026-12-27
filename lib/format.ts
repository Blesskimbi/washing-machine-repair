import type { Lang } from "./i18n.ts";

const locale = (lang: Lang) => (lang === "fa" ? "fa-IR" : "en-US");

/** fa-IR resolves to the Persian calendar and Persian digits on its own,
 *  so no date library is needed. */
const dateFmt = (lang: Lang) =>
  new Intl.DateTimeFormat(locale(lang), {
    day: "numeric",
    month: lang === "fa" ? "long" : "short",
    year: "numeric",
  });

const timeFmt = (lang: Lang) =>
  new Intl.DateTimeFormat(locale(lang), {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });

const number = (value: number, lang: Lang) => value.toLocaleString(locale(lang));

export const toman = (value: number, lang: Lang) =>
  lang === "fa"
    ? `${number(Math.round(value), "fa")} تومان`
    : `${number(Math.round(value), "en")} toman`;

export const jalaliDate = (ts: number, lang: Lang) => dateFmt(lang).format(new Date(ts));

export const timeOfDay = (ts: number, lang: Lang) => timeFmt(lang).format(new Date(ts));

/** «۲ ساعت و ۹ دقیقه» / "2h 9m". Whole minutes, matching how work is charged. */
export const durationPhrase = (ms: number, lang: Lang) => {
  const total = Math.floor(Math.max(0, ms) / 60_000);
  const hours = Math.floor(total / 60);
  const mins = total % 60;

  if (lang === "en") {
    if (!hours) return `${mins}m`;
    return mins ? `${hours}h ${mins}m` : `${hours}h`;
  }

  const h = `${number(hours, "fa")} ساعت`;
  const m = `${number(mins, "fa")} دقیقه`;
  if (!hours) return m;
  return mins ? `${h} و ${m}` : h;
};
