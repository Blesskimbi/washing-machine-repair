import type { Unit } from "./serviceTimer";

/** Both languages for the timer screen. Kept here rather than in
 *  lib/i18n.ts so the component stays self-contained and droppable. */
export const serviceText = {
  fa: {
    dir: "rtl" as const,
    ratePer: {
      hour: "نرخ ساعتی",
      minute: "نرخ دقیقه‌ای",
      second: "نرخ ثانیه‌ای",
    } as Record<Unit, string>,
    unitLabel: "واحد محاسبه",
    unitEvery: {
      hour: "هر ساعت",
      minute: "هر دقیقه",
      second: "هر ثانیه",
    } as Record<Unit, string>,
    sec: "SEC",

    history: "تاریخچه",
    restart: "شروع دوباره",
    end: "پایان",
    pause: "توقف",
    resume: "ادامه",
    start: "شروع",

    historyTitle: "نوبت‌های ذخیره‌شده",
    historyEmpty: "هنوز نوبتی ذخیره نشده است.",
    close: "بستن",
    cancel: "انصراف",

    restartTitle: "شروع دوباره؟",
    restartBody: "زمان این نوبت پاک می‌شود و از صفر شروع می‌شود.",
    restartYes: "پاک کن و شروع کن",
    endTitle: "پایان نوبت؟",
    endBody: "زمان متوقف می‌شود و این نوبت ذخیره می‌شود.",
    endYes: "پایان و ذخیره",

    earned: "مبلغ",
    worked: "مدت کارکرد",
    toEnglish: "English",
    langLabel: "تغییر زبان به انگلیسی",
  },

  en: {
    dir: "ltr" as const,
    ratePer: {
      hour: "Hourly rate",
      minute: "Rate per minute",
      second: "Rate per second",
    } as Record<Unit, string>,
    unitLabel: "Billing unit",
    unitEvery: {
      hour: "Every hour",
      minute: "Every minute",
      second: "Every second",
    } as Record<Unit, string>,
    sec: "SEC",

    history: "History",
    restart: "Restart",
    end: "End",
    pause: "Pause",
    resume: "Resume",
    start: "Start",

    historyTitle: "Saved sessions",
    historyEmpty: "No sessions saved yet.",
    close: "Close",
    cancel: "Cancel",

    restartTitle: "Start over?",
    restartBody: "This session's time is cleared and the clock returns to zero.",
    restartYes: "Clear and start",
    endTitle: "End the session?",
    endBody: "The clock stops and this session is saved.",
    endYes: "End and save",

    earned: "Amount",
    worked: "Time worked",
    toEnglish: "فارسی",
    langLabel: "Switch language to Persian",
  },
};

export type ServiceLang = keyof typeof serviceText;
export type ServiceStrings = (typeof serviceText)[ServiceLang];
