"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Languages, Moon, Sun } from "lucide-react";
import type { Locale } from "@/lib/portfolio-data";
import { getUi } from "@/lib/i18n";
import { readLocale, writeLocale } from "@/lib/locale-client";

const THEME_KEY = "portfolio-theme";

type Theme = "light" | "dark";

export default function SiteControls() {
  const pathname = usePathname();
  const [locale, setLocale] = useState<Locale>("id");
  const [theme, setTheme] = useState<Theme>("light");

  useEffect(() => {
    setLocale(readLocale());

    let stored: string | null = null;
    try {
      stored = localStorage.getItem(THEME_KEY);
    } catch {
      stored = null;
    }

    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    const initial: Theme =
      stored === "dark" || (!stored && prefersDark) ? "dark" : "light";

    setTheme(initial);
    document.documentElement.dataset.theme = initial;
    document.documentElement.classList.toggle("dark", initial === "dark");
  }, []);

  const toggleTheme = () => {
    const next: Theme = theme === "dark" ? "light" : "dark";
    setTheme(next);
    document.documentElement.dataset.theme = next;
    document.documentElement.classList.toggle("dark", next === "dark");

    try {
      localStorage.setItem(THEME_KEY, next);
    } catch {
      // Ignore storage errors.
    }
  };

  const toggleLocale = () => {
    const next: Locale = locale === "id" ? "en" : "id";
    setLocale(next);
    writeLocale(next);
  };

  if (pathname?.startsWith("/mft-ctrl-7x9k")) {
    return null;
  }

  return (
    <div className="site-controls">
      <Link href="/blog" className="site-control-btn">
        {getUi(locale).blog}
      </Link>

      <button
        type="button"
        className="site-control-btn"
        onClick={toggleLocale}
        aria-label={locale === "id" ? "Switch to English" : "Ganti ke Bahasa Indonesia"}
        title={locale === "id" ? "Switch to English" : "Ganti ke Bahasa Indonesia"}
      >
        <Languages size={16} />
        {locale === "id" ? "EN" : "ID"}
      </button>

      <button
        type="button"
        className="site-control-btn"
        onClick={toggleTheme}
        aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
        title={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
      >
        {theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
        <span aria-hidden="true">{theme === "dark" ? "Light" : "Dark"}</span>
      </button>
    </div>
  );
}
