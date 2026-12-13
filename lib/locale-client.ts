"use client";

import type { Locale } from "@/lib/portfolio-data";

export const LOCALE_STORAGE_KEY = "portfolio-locale";
export const LOCALE_EVENT = "portfolio:locale";

export function readLocale(): Locale {
  try {
    return localStorage.getItem(LOCALE_STORAGE_KEY) === "en" ? "en" : "id";
  } catch {
    return "id";
  }
}

export function writeLocale(locale: Locale) {
  try {
    localStorage.setItem(LOCALE_STORAGE_KEY, locale);
  } catch {
    // Storage can be blocked; the event still updates the current page.
  }

  window.dispatchEvent(new CustomEvent(LOCALE_EVENT, { detail: locale }));
}
