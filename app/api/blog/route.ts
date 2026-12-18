import { NextRequest, NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { isAuthenticated } from "@/lib/auth";
import { createPost, getAllPosts, getPublishedPosts } from "@/lib/blog";

function revalidateBlog(slug?: string) {
  revalidateTag("blog", "max");
  revalidatePath("/");
  revalidatePath("/blog");
  revalidatePath("/sitemap.xml");
  revalidatePath("/rss.xml");

  if (slug) {
    revalidatePath(`/blog/${slug}`);
  }
}

export async function GET(request: NextRequest) {
  try {
    const posts = isAuthenticated(request)
      ? await getAllPosts()
      : await getPublishedPosts();

    return NextResponse.json({ posts });
  } catch (error) {
    console.error("Blog GET error:", error);
    return NextResponse.json({ message: "Internal Server Error" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  if (!isAuthenticated(request)) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();

    if (!body?.title?.trim()) {
      return NextResponse.json({ message: "Title is required." }, { status: 400 });
    }

    const post = await createPost({
      slug: body.slug,
      title: body.title,
      titleEn: body.titleEn,
      excerpt: body.excerpt,
      excerptEn: body.excerptEn,
      content: body.content,
      contentEn: body.contentEn,
      published: body.published,
    });

    revalidateBlog(post.slug);

    return NextResponse.json({ post }, { status: 201 });
  } catch (error) {
    console.error("Blog POST error:", error);
    return NextResponse.json({ message: "Failed to create post." }, { status: 500 });
  }
}
