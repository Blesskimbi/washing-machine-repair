import type { Metadata, Viewport } from "next";
import "vazirmatn/Vazirmatn-font-face.css";
import "./globals.css";
import TimerProvider from "@/components/TimerProvider";
import MiniTimer from "@/components/MiniTimer";

export const metadata: Metadata = {
  title: "HYWORK · تایمر خدمات",
  description: "زمان و هزینه‌ی کار را لحظه‌به‌لحظه محاسبه می‌کند.",
  // Stops the browser offering to translate a Persian page. Translation
  // rewrites text nodes underneath React, which is the usual cause of
  // "removeChild: the node to be removed is not a child of this node".
  other: { google: "notranslate" },
};

export const viewport: Viewport = {
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f3f5f7" },
    { media: "(prefers-color-scheme: dark)", color: "#0b0b0c" },
  ],
};

// No script in here. A pre-paint script has to sit inside <body>, and
// React 19 hoists script tags out of the component tree, which leaves
// React's idea of the DOM out of step with the real one - the next
// re-render then fails with "removeChild: node is not a child".
// Dark mode follows the system in CSS instead; see app/globals.css.
//
// translate="no" keeps a browser's page translation from rewriting the
// Persian text nodes underneath React, which breaks it the same way.
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="fa"
      dir="rtl"
      translate="no"
      className="notranslate"
      suppressHydrationWarning
    >
      <body>
        <TimerProvider>
          {children}
          <MiniTimer />
        </TimerProvider>
      </body>
    </html>
  );
}
