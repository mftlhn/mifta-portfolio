"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { BlogPost } from "@/lib/blog-shared";
import { formatPostDate, localizePost } from "@/lib/blog-shared";
import type { Locale } from "@/lib/portfolio-data";
import { getUi } from "@/lib/i18n";
import { LOCALE_EVENT, readLocale } from "@/lib/locale-client";

export default function BlogList({ posts }: { posts: BlogPost[] }) {
  const [locale, setLocale] = useState<Locale>("id");
  const copy = getUi(locale);

  useEffect(() => {
    setLocale(readLocale());

    const onChange = (event: Event) => {
      const detail = (event as CustomEvent<Locale>).detail;
      if (detail === "id" || detail === "en") setLocale(detail);
    };

    window.addEventListener(LOCALE_EVENT, onChange);
    return () => window.removeEventListener(LOCALE_EVENT, onChange);
  }, []);

  return (
    <main
      style={{
        minHeight: "100vh",
        background: "var(--pg-bg)",
        color: "var(--pg-text)",
        fontFamily: "'Segoe UI', system-ui, sans-serif",
        padding: "88px 24px 72px",
      }}
    >
      <div style={{ maxWidth: 820, margin: "0 auto" }}>
        <Link
          href="/"
          style={{
            display: "inline-block",
            marginBottom: 28,
            fontSize: 14,
            fontWeight: 800,
            color: "var(--pg-text)",
            textDecoration: "none",
            borderBottom: "2px solid var(--pg-text)",
          }}
        >
          ← Portfolio
        </Link>

        <h1 style={{ fontSize: 40, fontWeight: 900, margin: "0 0 10px" }}>
          {copy.blogTitle}
        </h1>
        <p style={{ color: "var(--pg-muted)", fontSize: 16, lineHeight: 1.7, margin: "0 0 36px" }}>
          {copy.blogDesc}
        </p>

        {posts.length === 0 ? (
          <p style={{ color: "var(--pg-muted)" }}>{copy.noPosts}</p>
        ) : (
          <div style={{ display: "grid", gap: 20 }}>
            {posts.map((raw) => {
              const post = localizePost(raw, locale);

              return (
                <article
                  key={raw.id}
                  style={{
                    background: "var(--pg-surface)",
                    border: "2.5px solid var(--pg-line)",
                    borderRadius: 16,
                    boxShadow: "5px 5px 0 var(--pg-shadow-card)",
                    padding: "22px 24px",
                  }}
                >
                  <time
                    dateTime={raw.published_at ?? undefined}
                    style={{
                      fontSize: 12,
                      fontWeight: 800,
                      color: "var(--pg-soft)",
                      textTransform: "uppercase",
                      letterSpacing: "0.08em",
                    }}
                  >
                    {raw.published_at
                      ? formatPostDate(raw.published_at, locale)
                      : copy.published}
                  </time>

                  <h2 style={{ fontSize: 24, fontWeight: 900, margin: "8px 0 10px" }}>
                    <Link
                      href={`/blog/${raw.slug}`}
                      style={{ color: "inherit", textDecoration: "none" }}
                    >
                      {post.title}
                    </Link>
                  </h2>

                  {post.excerpt && (
                    <p style={{ color: "var(--pg-muted)", lineHeight: 1.7, margin: "0 0 14px" }}>
                      {post.excerpt}
                    </p>
                  )}

                  <Link
                    href={`/blog/${raw.slug}`}
                    style={{ fontWeight: 800, color: "var(--pg-text)" }}
                  >
                    {copy.readMore} →
                  </Link>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}
