import type { Metadata, Viewport } from "next";
import "vazirmatn/Vazirmatn-font-face.css";
import "./globals.css";
import JobProvider from "@/components/JobProvider";
import MiniTimer from "@/components/MiniTimer";

export const metadata: Metadata = {
  title: "HYWORK · تایمر خدمات",
  description: "زمان و هزینه‌ی کار را لحظه‌به‌لحظه محاسبه می‌کند.",
  // Stops Chrome offering to translate a page that is already Persian.
  // See the note on <html> below for why that matters here.
  other: { google: "notranslate" },
};

export const viewport: Viewport = {
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f3f5f7" },
    { media: "(prefers-color-scheme: dark)", color: "#0b0b0c" },
  ],
};

// Runs before the first paint so a saved dark choice never flashes light.
// Mirrors the storage key and the fallback in components/useTheme.ts.
const themeScript = `try{var t=localStorage.getItem("hwTheme");if(t!=="dark"&&t!=="light"){t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"}document.documentElement.dataset.theme=t}catch(e){}`;

// A page translator rewraps every text node it touches in its own <font>
// elements. React still holds the original text nodes, so the next render
// that deletes anything - handing the phone to the customer swaps the
// buttons in the options bar - calls removeChild on a node whose parent is
// now that <font>, and the whole screen falls over with
// "removeChild: the node to be removed is not a child of this node".
// The text is already Persian, so there is nothing to translate: say so,
// in all three of the ways Chrome looks for.
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="fa"
      dir="rtl"
      data-theme="light"
      translate="no"
      className="notranslate"
      suppressHydrationWarning
    >
      <body>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <JobProvider>
          {children}
          <MiniTimer />
        </JobProvider>
      </body>
    </html>
  );
}
