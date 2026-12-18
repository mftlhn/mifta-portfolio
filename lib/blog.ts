import { unstable_cache } from "next/cache";
import { supabase } from "@/lib/supabase";
import { slugifyProjectName } from "@/lib/portfolio-data";
import type { BlogPost } from "@/lib/blog-shared";

export type { BlogPost } from "@/lib/blog-shared";

export type BlogPostInput = {
  slug?: string;
  title: string;
  titleEn?: string;
  excerpt?: string;
  excerptEn?: string;
  content?: string;
  contentEn?: string;
  published?: boolean;
};

function toRow(input: BlogPostInput) {
  return {
    slug: input.slug?.trim() || slugifyProjectName(input.title),
    title: input.title.trim(),
    title_en: input.titleEn?.trim() || null,
    excerpt: input.excerpt?.trim() ?? "",
    excerpt_en: input.excerptEn?.trim() || null,
    content: input.content ?? "",
    content_en: input.contentEn?.trim() || null,
    published: Boolean(input.published),
    updated_at: new Date().toISOString(),
  };
}

const loadPublishedPosts = unstable_cache(
  async (): Promise<BlogPost[]> => {
    try {
      const { data, error } = await supabase
        .from("blog_posts")
        .select("*")
        .eq("published", true)
        .order("published_at", { ascending: false });

      if (error) throw error;
      return (data ?? []) as BlogPost[];
    } catch (error) {
      console.error("getPublishedPosts failed:", error);
      return [];
    }
  },
  ["blog-posts"],
  { revalidate: 300, tags: ["blog"] }
);

const loadPublishedPost = unstable_cache(
  async (slug: string): Promise<BlogPost | null> => {
    try {
      const { data, error } = await supabase
        .from("blog_posts")
        .select("*")
        .eq("slug", slug)
        .eq("published", true)
        .maybeSingle();

      if (error) throw error;
      return (data as BlogPost | null) ?? null;
    } catch (error) {
      console.error("getPublishedPost failed:", error);
      return null;
    }
  },
  ["blog-post"],
  { revalidate: 300, tags: ["blog"] }
);

export function getPublishedPosts(): Promise<BlogPost[]> {
  return loadPublishedPosts();
}

export function getPublishedPost(slug: string): Promise<BlogPost | null> {
  return loadPublishedPost(slug);
}

export async function getAllPosts(): Promise<BlogPost[]> {
  const { data, error } = await supabase
    .from("blog_posts")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) throw error;
  return (data ?? []) as BlogPost[];
}

export async function createPost(input: BlogPostInput): Promise<BlogPost> {
  const row = {
    ...toRow(input),
    published_at: input.published ? new Date().toISOString() : null,
  };

  const { data, error } = await supabase
    .from("blog_posts")
    .insert(row)
    .select("*")
    .single();

  if (error) throw error;
  return data as BlogPost;
}

export async function updatePost(
  id: string,
  input: BlogPostInput
): Promise<BlogPost> {
  const { data: existing, error: readError } = await supabase
    .from("blog_posts")
    .select("published_at, published")
    .eq("id", id)
    .maybeSingle();

  if (readError) throw readError;

  const row = toRow(input);
  const publishedAt =
    input.published && !existing?.published_at
      ? new Date().toISOString()
      : existing?.published_at ?? null;

  const { data, error } = await supabase
    .from("blog_posts")
    .update({ ...row, published_at: publishedAt })
    .eq("id", id)
    .select("*")
    .single();

  if (error) throw error;
  return data as BlogPost;
}

export async function deletePost(id: string): Promise<void> {
  const { error } = await supabase.from("blog_posts").delete().eq("id", id);
  if (error) throw error;
}
