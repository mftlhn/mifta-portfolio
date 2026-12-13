import type { MetadataRoute } from "next";
import { getPortfolioContent } from "@/lib/portfolio-content";
import { getProjectSlug } from "@/lib/portfolio-data";
import { getPublishedPosts } from "@/lib/blog";
import { SITE_URL } from "@/lib/site";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [content, posts] = await Promise.all([
    getPortfolioContent(),
    getPublishedPosts(),
  ]);
  const lastModified = new Date();

  const projectEntries: MetadataRoute.Sitemap = content.projects.map(
    (project) => ({
      url: `${SITE_URL}/projects/${getProjectSlug(project)}`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.7,
    })
  );

  const postEntries: MetadataRoute.Sitemap = posts.map((post) => ({
    url: `${SITE_URL}/blog/${post.slug}`,
    lastModified: post.updated_at ? new Date(post.updated_at) : lastModified,
    changeFrequency: "monthly",
    priority: 0.6,
  }));

  return [
    {
      url: SITE_URL,
      lastModified,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${SITE_URL}/blog`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    ...projectEntries,
    ...postEntries,
  ];
}
