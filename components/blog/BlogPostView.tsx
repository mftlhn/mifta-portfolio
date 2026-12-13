"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import type { BlogPost } from "@/lib/blog-shared";
import { formatPostDate, localizePost } from "@/lib/blog-shared";
import type { Locale } from "@/lib/portfolio-data";
import { getUi } from "@/lib/i18n";
import { LOCALE_EVENT, readLocale } from "@/lib/locale-client";

function renderContent(content: string): ReactNode[] {
  const blocks: ReactNode[] = [];
  const lines = content.split(/\r?\n/);
  let index = 0;
  let key = 0;

  while (index < lines.length) {
    const line = lines[index].trim();

    if (!line) {
      index++;
      continue;
    }

    if (line.startsWith("## ")) {
      blocks.push(<h2 key={key++}>{line.slice(3)}</h2>);
      index++;
      continue;
    }

    if (line.startsWith("- ")) {
      const items: string[] = [];

      while (index < lines.length && lines[index].trim().startsWith("- ")) {
        items.push(lines[index].trim().slice(2));
        index++;
      }

      blocks.push(
        <ul key={key++}>
          {items.map((item, itemIndex) => (
            <li key={itemIndex}>{item}</li>
          ))}
        </ul>
      );
      continue;
    }

    const paragraph: string[] = [];

    while (index < lines.length) {
      const current = lines[index].trim();
      if (!current || current.startsWith("## ") || current.startsWith("- ")) break;
      paragraph.push(current);
      index++;
    }

    blocks.push(<p key={key++}>{paragraph.join(" ")}</p>);
  }

  return blocks;
}

export default function BlogPostView({ post }: { post: BlogPost }) {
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

  const localized = localizePost(post, locale);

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
      <article style={{ maxWidth: 760, margin: "0 auto" }}>
        <Link
          href="/blog"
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
          {copy.backToBlog}
        </Link>

        <time
          dateTime={post.published_at ?? undefined}
          style={{
            fontSize: 12,
            fontWeight: 800,
            color: "var(--pg-soft)",
            textTransform: "uppercase",
            letterSpacing: "0.08em",
          }}
        >
          {post.published_at
            ? formatPostDate(post.published_at, locale)
            : copy.published}
        </time>

        <h1 style={{ fontSize: 40, fontWeight: 900, lineHeight: 1.15, margin: "10px 0 24px" }}>
          {localized.title}
        </h1>

        {localized.excerpt && (
          <p style={{ fontSize: 18, color: "var(--pg-muted)", lineHeight: 1.7, margin: "0 0 28px" }}>
            {localized.excerpt}
          </p>
        )}

        <div className="blog-prose">{renderContent(localized.content)}</div>
      </article>
    </main>
  );
}
