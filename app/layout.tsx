import type { Metadata, Viewport } from "next";
import "vazirmatn/Vazirmatn-font-face.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "HYWORK · تایمر خدمات",
  description: "زمان و هزینه‌ی کار را لحظه‌به‌لحظه محاسبه می‌کند.",
};

export const viewport: Viewport = {
  themeColor: "#f3f5f7",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fa" dir="rtl">
      <body>{children}</body>
    </html>
  );
}
