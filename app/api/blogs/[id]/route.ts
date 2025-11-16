import dbConnect from "@/lib/mongodb";
import Blog from "@/lib/models/Blog";
import { NextRequest, NextResponse } from "next/server";

// GET - Fetch single blog
export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  await dbConnect();

  try {
    const blog = await Blog.findById(params.id).populate(
      "author",
      "username email"
    );

    if (!blog) {
      return NextResponse.json({ message: "Blog not found" }, { status: 404 });
    }

    const transformedBlog = {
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
    };

    return NextResponse.json(
      {
        success: true,
        data: transformedBlog,
      },
      { status: 200 }
    );
  } catch (error: any) {
    console.error("Error fetching blog:", error);
    return NextResponse.json(
      { message: error.message || "Failed to fetch blog" },
      { status: 500 }
    );
  }
}

// PUT - Update blog
export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  await dbConnect();

  try {
    const updateData = await req.json();

    const blog = await Blog.findById(params.id);
    if (!blog) {
      return NextResponse.json({ message: "Blog not found" }, { status: 404 });
    }

    const updatedBlog = await Blog.findByIdAndUpdate(params.id, updateData, {
      new: true,
      runValidators: true,
    });

    return NextResponse.json(
      {
        success: true,
        message: "Blog updated successfully",
        data: updatedBlog,
      },
      { status: 200 }
    );
  } catch (error: any) {
    console.error("Error updating blog:", error);
    return NextResponse.json(
      { message: error.message || "Failed to update blog" },
      { status: 500 }
    );
  }
}

// DELETE - Delete blog
export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  await dbConnect();

  try {
    const blog = await Blog.findById(params.id);
    if (!blog) {
      return NextResponse.json({ message: "Blog not found" }, { status: 404 });
    }

    await Blog.findByIdAndDelete(params.id);

    return NextResponse.json(
      {
        success: true,
        message: "Blog deleted successfully",
      },
      { status: 200 }
    );
  } catch (error: any) {
    console.error("Error deleting blog:", error);
    return NextResponse.json(
      { message: error.message || "Failed to delete blog" },
      { status: 500 }
    );
  }
}
