export type Lang = "fa" | "en";

export const text = {
  fa: {
    // timer screen
    elapsed: "زمان سپری‌شده",
    currentCost: "هزینه فعلی",
    hourlyRate: "نرخ ساعتی",
    unit: "واحد محاسبه",
    perMinute: "هر دقیقه",

    // action bar
    history: "تاریخچه",
    restart: "شروع مجدد",
    end: "پایان",
    pause: "توقف",
    resume: "ادامه",
    start: "شروع",

    // rate sheet
    rateTitle: "نرخ ساعتی",
    rateHint: "نرخ پس از شروع کار قفل می‌شود.",
    rateUnit: "تومان در ساعت",
    save: "ذخیره",
    cancel: "انصراف",

    // confirmations
    confirmEndTitle: "پایان کار؟",
    confirmEndBody: "این جلسه ذخیره و به صورت‌حساب جاری اضافه می‌شود.",
    confirmEndYes: "پایان کار",
    finalAmount: "مبلغ این جلسه",
    confirmRestartTitle: "شروع مجدد؟",
    confirmRestartBody: "زمان این جلسه پاک می‌شود و از صفر شروع می‌شود. جلسه‌های ذخیره‌شده دست‌نخورده می‌مانند.",
    confirmRestartYes: "پاک کن و شروع کن",
    confirmPaidTitle: "پرداخت شد؟",
    confirmPaidBody: "این کار قابل بازگشت نیست.",
    confirmPaidClosing: "با این پرداخت، صورت‌حساب بسته می‌شود و به صورت‌حساب‌های پیشین می‌رود.",
    confirmPaidYes: "بله، پرداخت شد",

    // history modal
    historyTitle: "تاریخچه تایمر",
    historySubtitle: "Timer History · سفارش",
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
    close: "بستن",

    // invoices
    pastInvoices: "صورت‌حساب‌های پیشین",
    backToCurrent: "بازگشت",
    invoiceOpen: "باز",
    invoiceClosed: "بسته‌شده",
    demoInvoice: "نمونه",
    sessionCount: "جلسه",

    // empty states
    emptyUnpaid: "جلسه پرداخت‌نشده‌ای نیست.",
    emptyPaid: "هنوز جلسه‌ای پرداخت نشده است.",
    emptyInvoices: "هنوز صورت‌حسابی ثبت نشده است. با پایان دادن به یک جلسه، اولین صورت‌حساب ساخته می‌شود.",

    // mini timer and other page
    openTimer: "باز کردن تایمر",
    otherPage: "صفحه دیگر",
    backToTimer: "بازگشت به تایمر",

    // toggles
    lang: "EN",
    langLabel: "تغییر زبان",
    toLight: "حالت روشن",
    toDark: "حالت تیره",
  },

  en: {
    elapsed: "Elapsed time",
    currentCost: "Current cost",
    hourlyRate: "Hourly rate",
    unit: "Billing unit",
    perMinute: "Per minute",

    history: "History",
    restart: "Restart",
    end: "End",
    pause: "Pause",
    resume: "Resume",
    start: "Start",

    rateTitle: "Hourly rate",
    rateHint: "The rate locks once work starts.",
    rateUnit: "toman per hour",
    save: "Save",
    cancel: "Cancel",

    confirmEndTitle: "End this session?",
    confirmEndBody: "It will be saved to the current invoice.",
    confirmEndYes: "End session",
    finalAmount: "This session",
    confirmRestartTitle: "Start over?",
    confirmRestartBody: "This session's time is discarded and the clock returns to zero. Saved sessions are untouched.",
    confirmRestartYes: "Discard and restart",
    confirmPaidTitle: "Mark as paid?",
    confirmPaidBody: "This cannot be undone.",
    confirmPaidClosing: "This is the last unpaid session, so the invoice will close and move to past invoices.",
    confirmPaidYes: "Yes, mark paid",

    historyTitle: "Timer History",
    historySubtitle: "Timer History · order",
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
    close: "Close",

    pastInvoices: "Previous invoices",
    backToCurrent: "Back",
    invoiceOpen: "Open",
    invoiceClosed: "Closed",
    demoInvoice: "Sample",
    sessionCount: "sessions",

    emptyUnpaid: "No unpaid sessions.",
    emptyPaid: "No sessions have been paid yet.",
    emptyInvoices: "No invoices yet. Ending a session creates the first one.",

    openTimer: "Open the timer",
    otherPage: "other page",
    backToTimer: "Back to the timer",

    lang: "فا",
    langLabel: "Change language",
    toLight: "Light mode",
    toDark: "Dark mode",
  },
} as const;

export type Strings = (typeof text)["fa"];
