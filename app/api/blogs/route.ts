import dbConnect from "@/lib/mongodb";
import Blog from "@/lib/models/Blog";
import User from "@/lib/models/User";
import { NextRequest, NextResponse } from "next/server";

// GET - Fetch all blogs (published only for non-admins)
export async function GET(req: NextRequest) {
  await dbConnect();

  try {
    const { searchParams } = new URL(req.url);
    const category = searchParams.get("category");
    const published = searchParams.get("published");
    const includeUnpublished = searchParams.get("includeUnpublished");

    let query: any = {};

    if (category) {
      query.category = category;
    }

    // By default, only show published blogs
    if (includeUnpublished !== "true") {
      query.published = true;
    } else if (published) {
      query.published = published === "true";
    }

    const blogs = await Blog.find(query)
      .populate("author", "username email")
      .sort({ createdAt: -1 });

    const transformedBlogs = blogs.map((blog: any) => ({
      _id: blog._id.toString(),
      title: blog.title,
      content: blog.content,
      excerpt: blog.excerpt,
      authorName: blog.author?.username || "Admin",
      authorId: blog.author?._id?.toString(),
      category: blog.category,
      tags: blog.tags,
      published: blog.published,
      createdAt: blog.createdAt,
      updatedAt: blog.updatedAt,
    }));

    return NextResponse.json(
      {
        success: true,
        data: transformedBlogs,
      },
      { status: 200 }
    );
  } catch (error: any) {
    console.error("Error fetching blogs:", error);
    return NextResponse.json(
      { message: error.message || "Failed to fetch blogs" },
      { status: 500 }
    );
  }
}

// POST - Create a new blog
export async function POST(req: NextRequest) {
  await dbConnect();

  try {
    const { title, content, excerpt, author, category, tags, published } =
      await req.json();

    if (!title || !content || !excerpt || !author || !category) {
      return NextResponse.json(
        { message: "Missing required fields" },
        { status: 400 }
      );
    }

    // Verify author exists and is admin
    const authorUser = await User.findById(author);
    if (!authorUser || authorUser.role !== "admin") {
      return NextResponse.json(
        { message: "Only admins can create blogs" },
        { status: 403 }
      );
    }

    const newBlog = await Blog.create({
      title,
      content,
      excerpt,
      author,
      category,
      tags: tags || [],
      published: published || false,
    });

    return NextResponse.json(
      {
        success: true,
        message: "Blog created successfully!",
        data: newBlog,
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error("Error creating blog:", error);
    return NextResponse.json(
      { message: error.message || "Failed to create blog" },
      { status: 500 }
    );
  }
}
