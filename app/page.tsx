import type { Metadata } from "next";
import PortfolioPage from "@/components/portfolio/PortfolioPage";
import { getPortfolioContent } from "@/lib/portfolio-content";
import { SITE_URL } from "@/lib/site";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const content = await getPortfolioContent();
  const title = `${content.fullName} — ${content.role}`;
  const description = content.summary.replace(/\s+/g, " ").trim().slice(0, 160);

  return {
    title,
    description,
    keywords: content.skills,
    alternates: { canonical: "/" },
    openGraph: {
      type: "website",
      url: SITE_URL,
      siteName: content.fullName,
      title,
      description,
      locale: "id_ID",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
}

export default async function HomePage() {
  const content = await getPortfolioContent();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: content.fullName,
    jobTitle: content.role,
    description: content.summary,
    url: SITE_URL,
    email: content.contactEmail ? `mailto:${content.contactEmail}` : undefined,
    address: {
      "@type": "PostalAddress",
      addressLocality: content.location,
    },
    knowsAbout: content.skills,
    worksFor: content.workExperiences[0]
      ? {
          "@type": "Organization",
          name: content.workExperiences[0].companyName,
        }
      : undefined,
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <PortfolioPage initialContent={content} />
    </>
  );
}
