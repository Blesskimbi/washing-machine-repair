"use client";
import { useEffect, useState } from "react";

export type Theme = "light" | "dark";

// Same key the inline script in app/layout.tsx reads.
const KEY = "hwTheme";

const apply = (theme: Theme) => {
  document.documentElement.dataset.theme = theme;
};

export function useTheme() {
  const [theme, setTheme] = useState<Theme>("light");

  // The inline script already picked the theme; read it back after mount
  // so the server and the client render the same first screen.
  useEffect(() => {
    setTheme(document.documentElement.dataset.theme === "dark" ? "dark" : "light");
  }, []);

  // Follow the system while the person has not chosen for themselves.
  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => {
      let chosen = null;
      try {
        chosen = localStorage.getItem(KEY);
      } catch {}
      if (chosen === "dark" || chosen === "light") return;
      const next: Theme = media.matches ? "dark" : "light";
      apply(next);
      setTheme(next);
    };
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, []);

  const toggle = () =>
    setTheme((current) => {
      const next: Theme = current === "dark" ? "light" : "dark";
      apply(next);
      try {
        localStorage.setItem(KEY, next);
      } catch {}
      return next;
    });

  return { theme, toggle };
}
