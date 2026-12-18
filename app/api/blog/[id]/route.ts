import { NextRequest, NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { isAuthenticated } from "@/lib/auth";
import { deletePost, updatePost } from "@/lib/blog";

type RouteContext = {
  params: Promise<{ id: string }>;
};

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

export async function PUT(request: NextRequest, { params }: RouteContext) {
  if (!isAuthenticated(request)) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await params;
    const body = await request.json();

    if (!body?.title?.trim()) {
      return NextResponse.json({ message: "Title is required." }, { status: 400 });
    }

    const post = await updatePost(id, {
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

    return NextResponse.json({ post });
  } catch (error) {
    console.error("Blog PUT error:", error);
    return NextResponse.json({ message: "Failed to update post." }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest, { params }: RouteContext) {
  if (!isAuthenticated(request)) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await params;
    await deletePost(id);

    revalidateBlog();

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Blog DELETE error:", error);
    return NextResponse.json({ message: "Failed to delete post." }, { status: 500 });
  }
}
