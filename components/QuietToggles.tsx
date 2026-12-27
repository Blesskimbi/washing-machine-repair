"use client";
import type { Lang, Strings } from "@/lib/i18n";
import { Moon, Sun } from "./icons";
import { useTheme } from "./useTheme";

type Props = { t: Strings; lang: Lang; onLang: (lang: Lang) => void };

/** Language and theme. The design shows no top bar, so these stay small
 *  and low-contrast in the corner rather than competing with the dial. */
export default function QuietToggles({ t, lang, onLang }: Props) {
  const { theme, toggle } = useTheme();

  return (
    <>
      <button
        className="quiet"
        onClick={() => onLang(lang === "fa" ? "en" : "fa")}
        aria-label={t.langLabel}
      >
        {t.lang}
      </button>
      <button
        className="quiet quiet-icon"
        onClick={toggle}
        aria-label={theme === "dark" ? t.toLight : t.toDark}
      >
        {theme === "dark" ? <Sun /> : <Moon />}
      </button>
    </>
  );
}
