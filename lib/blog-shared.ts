import type { Locale } from "@/lib/portfolio-data";

export type BlogPost = {
  id: string;
  slug: string;
  title: string;
  title_en: string | null;
  excerpt: string;
  excerpt_en: string | null;
  content: string;
  content_en: string | null;
  published: boolean;
  published_at: string | null;
  created_at: string;
  updated_at: string;
};

export function localizePost(post: BlogPost, locale: Locale) {
  const isEnglish = locale === "en";

  return {
    ...post,
    title: isEnglish && post.title_en ? post.title_en : post.title,
    excerpt: isEnglish && post.excerpt_en ? post.excerpt_en : post.excerpt,
    content: isEnglish && post.content_en ? post.content_en : post.content,
  };
}

const MONTHS = {
  id: [
    "Januari",
    "Februari",
    "Maret",
    "April",
    "Mei",
    "Juni",
    "Juli",
    "Agustus",
    "September",
    "Oktober",
    "November",
    "Desember",
  ],
  en: [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ],
};

/**
 * Deterministic UTC formatting so server and client always render the same
 * string. Intl/locale formatting depends on timezone and ICU data, which
 * caused hydration mismatches.
 */
export function formatPostDate(iso: string, locale: Locale): string {
  const date = new Date(iso);

  if (Number.isNaN(date.getTime())) return "";

  const day = date.getUTCDate();
  const month = MONTHS[locale][date.getUTCMonth()];
  const year = date.getUTCFullYear();

  return locale === "id"
    ? `${day} ${month} ${year}`
    : `${month} ${day}, ${year}`;
}
