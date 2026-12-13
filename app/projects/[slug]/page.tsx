import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ExternalLink } from "lucide-react";
import { FaGithub } from "react-icons/fa";
import { getProjectSlug, safeExternalUrl } from "@/lib/portfolio-data";
import { getPortfolioContent } from "@/lib/portfolio-content";
import { SITE_URL } from "@/lib/site";

export const revalidate = 300;

type ProjectPageProps = {
  params: Promise<{ slug: string }>;
};

async function findProject(slug: string) {
  const content = await getPortfolioContent();
  const project = content.projects.find(
    (item) => getProjectSlug(item) === slug.toLowerCase()
  );

  return { content, project };
}

export async function generateStaticParams() {
  const content = await getPortfolioContent();

  return content.projects.map((project) => ({
    slug: getProjectSlug(project),
  }));
}

export async function generateMetadata({
  params,
}: ProjectPageProps): Promise<Metadata> {
  const { slug } = await params;
  const { project } = await findProject(slug);

  if (!project) {
    return { title: "Project not found" };
  }

  const description = project.description.replace(/\s+/g, " ").trim().slice(0, 160);
  const url = `${SITE_URL}/projects/${getProjectSlug(project)}`;

  return {
    title: project.name,
    description,
    alternates: { canonical: `/projects/${getProjectSlug(project)}` },
    openGraph: {
      type: "article",
      url,
      title: project.name,
      description,
      images:
        project.imageUrls && project.imageUrls.length > 0
          ? [{ url: project.imageUrls[0], alt: project.name }]
          : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: project.name,
      description,
    },
  };
}

export default async function ProjectPage({ params }: ProjectPageProps) {
  const { slug } = await params;
  const { content, project } = await findProject(slug);

  if (!project) {
    notFound();
  }

  const projectUrl = `${SITE_URL}/projects/${getProjectSlug(project)}`;
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: project.name,
    description: project.description,
    url: projectUrl,
    image: project.imageUrls?.length ? project.imageUrls : undefined,
    keywords: project.stack,
    author: {
      "@type": "Person",
      name: content.fullName,
      url: SITE_URL,
    },
  };

  return (
    <main
      style={{
        fontFamily: "'Segoe UI', system-ui, sans-serif",
        background: "var(--pg-bg)",
        color: "var(--pg-text)",
        minHeight: "100vh",
        padding: "48px 24px 72px",
      }}
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />

      <article style={{ maxWidth: 880, margin: "0 auto" }}>
        <Link
          href="/#projects"
          style={{
            display: "inline-block",
            marginBottom: 24,
            fontSize: 14,
            fontWeight: 800,
            color: "var(--pg-text)",
            textDecoration: "none",
            borderBottom: "2px solid var(--pg-line)",
          }}
        >
          ← Back to projects
        </Link>

        <h1 style={{ fontSize: 36, fontWeight: 900, lineHeight: 1.15, margin: "0 0 16px" }}>
          {project.name}
        </h1>

        <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 28 }}>
          {project.stack.map((tech) => (
            <span
              key={tech}
              style={{
                fontSize: 13,
                fontWeight: 700,
                background: "#E0F7F4",
                border: "1.5px solid #4FC3B0",
                borderRadius: 6,
                padding: "3px 12px",
                color: "#111",
              }}
            >
              {tech}
            </span>
          ))}
        </div>

        {project.imageUrls && project.imageUrls.length > 0 && (
          <div
            style={{
              display: "grid",
              gap: 16,
              gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
              marginBottom: 32,
            }}
          >
            {project.imageUrls.map((src, index) => (
              <div
                key={`${src}-${index}`}
                style={{
                  position: "relative",
                  width: "100%",
                  aspectRatio: "16 / 9",
                  borderRadius: 14,
                  border: "2.5px solid var(--pg-line)",
                  boxShadow: "5px 5px 0 var(--pg-shadow-card)",
                  overflow: "hidden",
                }}
              >
                <Image
                  src={src}
                  alt={`${project.name} screenshot ${index + 1}`}
                  fill
                  sizes="(max-width: 768px) 100vw, 420px"
                  style={{ objectFit: "cover" }}
                  loading={index === 0 ? "eager" : "lazy"}
                />
              </div>
            ))}
          </div>
        )}

        <p style={{ fontSize: 17, lineHeight: 1.75, color: "var(--pg-muted)", margin: "0 0 32px", whiteSpace: "pre-line" }}>
          {project.description}
        </p>

        <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
          {safeExternalUrl(project.demoUrl) && (
            <a
              href={safeExternalUrl(project.demoUrl)}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 8,
                padding: "10px 22px",
                border: "2.5px solid var(--pg-line)",
                borderRadius: 12,
                background: "#4FC3B0",
                color: "#111",
                fontWeight: 800,
                fontSize: 15,
                textDecoration: "none",
                boxShadow: "3px 3px 0 var(--pg-shadow-btn)",
              }}
            >
              <ExternalLink size={16} />
              Live Demo
            </a>
          )}
          {safeExternalUrl(project.repoUrl) && (
            <a
              href={safeExternalUrl(project.repoUrl)}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 8,
                padding: "10px 22px",
                border: "2.5px solid var(--pg-line)",
                borderRadius: 12,
                background: "var(--pg-surface)",
                color: "var(--pg-text)",
                fontWeight: 800,
                fontSize: 15,
                textDecoration: "none",
                boxShadow: "3px 3px 0 var(--pg-shadow-btn)",
              }}
            >
              <FaGithub size={16} />
              Source Code
            </a>
          )}
        </div>
      </article>
    </main>
  );
}
