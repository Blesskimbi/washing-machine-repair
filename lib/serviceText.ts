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
    /** what the price is built from, under the clock */
    billed: {
      hour: "ساعت محاسبه‌شده",
      minute: "دقیقه محاسبه‌شده",
      second: "ثانیه محاسبه‌شده",
    } as Record<Unit, string>,
    notYet: {
      hour: "هنوز ساعتی کامل نشده",
      minute: "هنوز دقیقه‌ای کامل نشده",
      second: "هنوز ثانیه‌ای کامل نشده",
    } as Record<Unit, string>,

    demoAdd: "نمایش: ۱۵ دقیقه اضافه کن",
    history: "تاریخچه",
    restart: "شروع دوباره",
    end: "پایان",
    pause: "توقف",
    resume: "ادامه",
    start: "شروع",

    historyTitle: "تاریخچه تایمر",
    historySub: "تاریخچه تایمر",
    orderWord: "سفارش",
    unpaid: "پرداخت‌نشده",
    paid: "پرداخت‌شده",
    summary: "خلاصه عملکرد",
    totalActive: "کل زمان فعالیت",
    totalCost: "مجموع هزینه",
    startTime: "ساعت شروع",
    endTime: "ساعت پایان",
    activeFor: "مدت فعالیت",
    pausedFor: "مدت توقف",
    cost: "هزینه",
    markPaid: "ثبت پرداخت",
    historyEmpty: "هنوز نوبتی ذخیره نشده است.",
    emptyUnpaid: "نوبت پرداخت‌نشده‌ای نیست.",
    emptyPaid: "هنوز نوبتی پرداخت نشده است.",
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

    /* the opened card: how the amount was reached */
    breakdown: "محاسبهٔ این مبلغ",
    unitPrice: "بهای هر واحد",
    notCharged: "هنوز حساب نشده",
    total: "جمع کل",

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
    billed: {
      hour: "hours billed",
      minute: "minutes billed",
      second: "seconds billed",
    } as Record<Unit, string>,
    notYet: {
      hour: "no full hour yet",
      minute: "no full minute yet",
      second: "no full second yet",
    } as Record<Unit, string>,

    demoAdd: "Demo: add 15 minutes",
    history: "History",
    restart: "Restart",
    end: "End",
    pause: "Pause",
    resume: "Resume",
    start: "Start",

    historyTitle: "Timer history",
    historySub: "Timer history",
    orderWord: "order",
    unpaid: "Unpaid",
    paid: "Paid",
    summary: "Summary",
    totalActive: "Total active time",
    totalCost: "Total cost",
    startTime: "Start time",
    endTime: "End time",
    activeFor: "Active for",
    pausedFor: "Paused for",
    cost: "Cost",
    markPaid: "Mark paid",
    historyEmpty: "No sessions saved yet.",
    emptyUnpaid: "No unpaid sessions.",
    emptyPaid: "No sessions have been paid yet.",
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

    /* the opened card: how the amount was reached */
    breakdown: "How this was billed",
    unitPrice: "Price per unit",
    notCharged: "Not yet charged",
    total: "Total",

    toEnglish: "فارسی",
    langLabel: "Switch language to Persian",
  },
};

export type ServiceLang = keyof typeof serviceText;
export type ServiceStrings = (typeof serviceText)[ServiceLang];
