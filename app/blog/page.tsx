import type { Metadata } from "next";
import { getPublishedPosts } from "@/lib/blog";
import BlogList from "@/components/blog/BlogList";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Blog",
  description:
    "Writing about web development, projects, and things I learn along the way.",
  alternates: { canonical: "/blog" },
};

export default async function BlogPage() {
  const posts = await getPublishedPosts();

  return <BlogList posts={posts} />;
}
