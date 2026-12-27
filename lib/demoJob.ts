/** Demo details for the job card. Fixed for step 1; the charges
 *  (rate, call-out fee, minimum) are the editable part.
 *
 *  `image` is the order thumbnail. Leave it out and the screens fall back
 *  to the appliance icon; set it to a path under /public to show a real
 *  photograph instead. */
export type OrderImage = { src: string; alt: string };

export const orderImage: OrderImage | null = null;
export const demoJob = {
  fa: {
    service: "تعمیر ماشین لباسشویی",
    appliance: "ال‌جی، مدل WM-345",
    technician: "علی مرادی",
    customer: "سارا رضایی",
    address: "تهران، سعادت‌آباد، خیابان ۲۴، پلاک ۱۲",
  },
  en: {
    service: "Washing machine repair",
    appliance: "LG, model WM-345",
    technician: "Ali Moradi",
    customer: "Sara Rezaei",
    address: "24th Street, Saadat Abad, Tehran",
  },
};
