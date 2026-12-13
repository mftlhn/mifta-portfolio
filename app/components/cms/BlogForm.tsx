"use client";

import { useEffect, useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import type { BlogPost } from "@/lib/blog-shared";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

type Draft = {
  id?: string;
  slug: string;
  title: string;
  titleEn: string;
  excerpt: string;
  excerptEn: string;
  content: string;
  contentEn: string;
  published: boolean;
};

const emptyDraft: Draft = {
  slug: "",
  title: "",
  titleEn: "",
  excerpt: "",
  excerptEn: "",
  content: "",
  contentEn: "",
  published: false,
};

export default function BlogForm() {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [draft, setDraft] = useState<Draft>(emptyDraft);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState("");

  const load = async () => {
    try {
      const response = await fetch("/api/blog", { credentials: "include" });

      if (response.status === 401) {
        setStatus("Unauthorized.");
        return;
      }

      const data = (await response.json()) as { posts?: BlogPost[] };
      setPosts(data.posts ?? []);
    } catch {
      setStatus("Failed to load posts.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const update = <K extends keyof Draft>(key: K, value: Draft[K]) => {
    setDraft((prev) => ({ ...prev, [key]: value }));
  };

  const editPost = (post: BlogPost) => {
    setDraft({
      id: post.id,
      slug: post.slug,
      title: post.title,
      titleEn: post.title_en ?? "",
      excerpt: post.excerpt,
      excerptEn: post.excerpt_en ?? "",
      content: post.content,
      contentEn: post.content_en ?? "",
      published: post.published,
    });
    setStatus("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const save = async () => {
    if (!draft.title.trim()) {
      setStatus("Title is required.");
      return;
    }

    setSaving(true);
    setStatus("");

    try {
      const payload = {
        slug: draft.slug,
        title: draft.title,
        titleEn: draft.titleEn,
        excerpt: draft.excerpt,
        excerptEn: draft.excerptEn,
        content: draft.content,
        contentEn: draft.contentEn,
        published: draft.published,
      };

      const response = await fetch(
        draft.id ? `/api/blog/${draft.id}` : "/api/blog",
        {
          method: draft.id ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify(payload),
        }
      );

      if (!response.ok) throw new Error();

      setDraft(emptyDraft);
      setStatus("Post saved.");
      await load();
    } catch {
      setStatus("Failed to save post.");
    } finally {
      setSaving(false);
    }
  };

  const remove = async (id: string) => {
    if (!window.confirm("Delete this post?")) return;

    try {
      const response = await fetch(`/api/blog/${id}`, {
        method: "DELETE",
        credentials: "include",
      });

      if (!response.ok) throw new Error();

      if (draft.id === id) setDraft(emptyDraft);
      setStatus("Post deleted.");
      await load();
    } catch {
      setStatus("Failed to delete post.");
    }
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-start justify-between gap-4">
        <div>
          <CardTitle>Blog</CardTitle>
          <CardDescription>
            Write posts in Indonesian and English. Only published posts appear on
            the site.
          </CardDescription>
        </div>

        <Button type="button" variant="outline" onClick={() => setDraft(emptyDraft)}>
          <Plus className="mr-2 h-4 w-4" />
          New Post
        </Button>
      </CardHeader>

      <CardContent className="space-y-8">
        {status && <p className="text-sm text-muted-foreground">{status}</p>}

        {loading ? (
          <p className="text-sm text-muted-foreground">Loading posts...</p>
        ) : posts.length === 0 ? (
          <p className="text-sm text-muted-foreground">No posts yet.</p>
        ) : (
          <div className="space-y-2">
            {posts.map((post) => (
              <div
                key={post.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-lg border p-3"
              >
                <div className="flex items-center gap-2">
                  <span className="font-semibold">{post.title}</span>
                  <Badge variant={post.published ? "default" : "secondary"}>
                    {post.published ? "Published" : "Draft"}
                  </Badge>
                  <span className="text-xs text-muted-foreground">/{post.slug}</span>
                </div>

                <div className="flex gap-2">
                  <Button type="button" size="sm" variant="outline" onClick={() => editPost(post)}>
                    <Pencil className="mr-1 h-4 w-4" />
                    Edit
                  </Button>
                  <Button type="button" size="sm" variant="destructive" onClick={() => remove(post.id)}>
                    <Trash2 className="mr-1 h-4 w-4" />
                    Delete
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="space-y-4 rounded-lg border p-4">
          <h3 className="font-semibold">
            {draft.id ? "Edit post" : "New post"}
          </h3>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="blogTitle">Title (ID)</Label>
              <Input
                id="blogTitle"
                value={draft.title}
                onChange={(e) => update("title", e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="blogTitleEn">Title (EN)</Label>
              <Input
                id="blogTitleEn"
                value={draft.titleEn}
                onChange={(e) => update("titleEn", e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="blogSlug">URL Slug</Label>
              <Input
                id="blogSlug"
                placeholder="auto-from-title"
                value={draft.slug}
                onChange={(e) => update("slug", e.target.value)}
              />
            </div>

            <div className="flex items-end gap-2 pb-2">
              <input
                id="blogPublished"
                type="checkbox"
                checked={draft.published}
                onChange={(e) => update("published", e.target.checked)}
                className="h-4 w-4"
              />
              <Label htmlFor="blogPublished">Published</Label>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="blogExcerpt">Excerpt (ID)</Label>
              <Textarea
                id="blogExcerpt"
                rows={3}
                value={draft.excerpt}
                onChange={(e) => update("excerpt", e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="blogExcerptEn">Excerpt (EN)</Label>
              <Textarea
                id="blogExcerptEn"
                rows={3}
                value={draft.excerptEn}
                onChange={(e) => update("excerptEn", e.target.value)}
              />
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="blogContent">Content (ID)</Label>
              <Textarea
                id="blogContent"
                rows={14}
                value={draft.content}
                onChange={(e) => update("content", e.target.value)}
                placeholder={"## Heading\n\nParagraph.\n\n- bullet"}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="blogContentEn">Content (EN)</Label>
              <Textarea
                id="blogContentEn"
                rows={14}
                value={draft.contentEn}
                onChange={(e) => update("contentEn", e.target.value)}
                placeholder={"## Heading\n\nParagraph.\n\n- bullet"}
              />
            </div>
          </div>

          <div className="flex justify-end">
            <Button type="button" onClick={save} disabled={saving}>
              {saving ? "Saving..." : "Save Post"}
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
