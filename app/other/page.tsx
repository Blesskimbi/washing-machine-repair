"use client";
import Link from "next/link";
import { text } from "@/lib/i18n";
import { useTimer } from "@/components/TimerProvider";

/** A second route so the mini timer has somewhere to be seen. It exists
 *  to demonstrate and test the cross-page requirement, nothing more. */
export default function OtherPage() {
  const t = text[useTimer().state.lang];

  return (
    <main className="plain">
      <p>{t.otherPage}</p>
      <Link href="/">{t.backToTimer}</Link>
    </main>
  );
}
