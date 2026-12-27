"use client";
import { useEffect, useState } from "react";

export type Theme = "light" | "dark";

const KEY = "hwTheme";
const QUERY = "(prefers-color-scheme: dark)";

const chosen = (): Theme | null => {
  try {
    const value = localStorage.getItem(KEY);
    return value === "dark" || value === "light" ? value : null;
  } catch {
    return null;
  }
};

/** Dark follows the system through CSS on its own. This only handles
 *  an explicit choice, stamped as data-theme on <html>, which the
 *  stylesheet treats as an override. Nothing runs before paint, so a
 *  choice that differs from the system shows for one frame before it
 *  applies - the price of not putting a script in the React tree. */
export function useTheme() {
  const [theme, setTheme] = useState<Theme>("light");

  useEffect(() => {
    const saved = chosen();
    if (saved) document.documentElement.dataset.theme = saved;

    const media = window.matchMedia(QUERY);
    setTheme(saved ?? (media.matches ? "dark" : "light"));

    // Follow the system while nothing has been chosen here.
    const onChange = () => {
      if (!chosen()) setTheme(media.matches ? "dark" : "light");
    };
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, []);

  const toggle = () =>
    setTheme((current) => {
      const next: Theme = current === "dark" ? "light" : "dark";
      document.documentElement.dataset.theme = next;
      try {
        localStorage.setItem(KEY, next);
      } catch {}
      return next;
    });

  return { theme, toggle };
}
