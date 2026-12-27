import type { Metadata, Viewport } from "next";
import "vazirmatn/Vazirmatn-font-face.css";
import "./globals.css";
import JobProvider from "@/components/JobProvider";
import MiniTimer from "@/components/MiniTimer";

export const metadata: Metadata = {
  title: "HYWORK · تایمر خدمات",
  description: "زمان و هزینه‌ی کار را لحظه‌به‌لحظه محاسبه می‌کند.",
  // Stops the browser offering to translate a page that is already
  // Persian. See the note on <html> below for why that matters here.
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
// React's idea of the DOM out of step with the real one. Dark mode
// follows the system in CSS instead; see app/globals.css, and data-theme
// is only the override the toggle sets after mount.
//
// translate="no" matters for the same reason. A page translator rewraps
// every text node it touches in its own <font> elements while React goes
// on holding the originals, so the next render that deletes anything -
// handing the phone to the customer swaps both buttons in the options
// bar - calls removeChild on a node whose parent is now one of those
// wrappers, and the screen falls over with "removeChild: the node to be
// removed is not a child of this node". The text is already Persian, so
// there is nothing to translate: say so, in all three of the ways Chrome
// looks for.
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
        <JobProvider>
          {children}
          <MiniTimer />
        </JobProvider>
      </body>
    </html>
  );
}
