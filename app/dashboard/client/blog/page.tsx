"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { authManager, type User } from "@/lib/auth";
import ClientNav from "@/components/client/client-nav";
import { Calendar, Tag, BookOpen } from "lucide-react";

interface Blog {
  _id: string;
  title: string;
  excerpt: string;
  content: string;
  category: string;
  authorName: string;
  createdAt: string;
}

export default function ClientBlogPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [selectedBlog, setSelectedBlog] = useState<Blog | null>(null);
  const [pageLoading, setPageLoading] = useState(true);

  const categories = [
    "All",
    "Depression",
    "Anxiety",
    "Stress Management",
    "Self-Care",
    "Relationships",
    "Coping Strategies",
    "Mental Wellness",
    "Other",
  ];

  useEffect(() => {
    const currentUser = authManager.getCurrentUser();
    if (!currentUser || currentUser.role !== "client") {
      router.push("/auth/login");
    } else {
      setUser(currentUser);
      fetchBlogs();
    }
  }, [router]);

  const fetchBlogs = async () => {
    try {
      const response = await fetch("/api/blogs");
      const data = await response.json();
      if (data.success) {
        setBlogs(data.data);
      }
    } catch (error) {
      console.error("Error fetching blogs:", error);
    } finally {
      setPageLoading(false);
    }
  };

  const handleLogout = () => {
    authManager.logout();
    router.push("/auth/login");
  };

  const filteredBlogs =
    selectedCategory === "All"
      ? blogs
      : blogs.filter((blog) => blog.category === selectedCategory);

  if (pageLoading)
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        Loading...
      </div>
    );

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <ClientNav user={user} onLogout={handleLogout} />

      <main className="flex-1 max-w-6xl mx-auto w-full px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">
            Mental Health Resources
          </h1>
          <p className="text-muted-foreground">
            Helpful articles and guides for your wellness journey
          </p>
        </div>

        {/* Category Filter */}
        <div className="mb-8 flex flex-wrap gap-2">
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                selectedCategory === category
                  ? "bg-primary text-primary-foreground"
                  : "bg-card border border-border text-foreground hover:bg-muted"
              }`}
            >
              {category}
            </button>
          ))}
        </div>

        {/* Blog List/Detail View */}
        {selectedBlog ? (
          <div className="bg-card rounded-xl border border-border p-8">
            <button
              onClick={() => setSelectedBlog(null)}
              className="text-primary hover:text-primary/80 mb-6 flex items-center gap-2"
            >
              ← Back to articles
            </button>

            <article>
              <h1 className="text-4xl font-bold text-foreground mb-4">
                {selectedBlog.title}
              </h1>

              <div className="flex flex-wrap gap-4 items-center mb-6 text-sm text-muted-foreground">
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4" />
                  {new Date(selectedBlog.createdAt).toLocaleDateString()}
                </div>
                <div className="flex items-center gap-2">
                  <Tag className="w-4 h-4" />
                  {selectedBlog.category}
                </div>
                <div className="flex items-center gap-2">
                  <BookOpen className="w-4 h-4" />
                  By {selectedBlog.authorName}
                </div>
              </div>

              <div className="prose prose-invert max-w-none">
                <div className="text-foreground whitespace-pre-wrap leading-relaxed">
                  {selectedBlog.content}
                </div>
              </div>
            </article>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredBlogs.length === 0 ? (
              <div className="col-span-full bg-card rounded-xl border border-border p-12 text-center">
                <BookOpen className="w-12 h-12 text-muted-foreground-light mx-auto mb-4 opacity-50" />
                <p className="text-muted-foreground mb-2">
                  No articles found in this category
                </p>
                <p className="text-sm text-muted-foreground-light">
                  Try selecting a different category
                </p>
              </div>
            ) : (
              filteredBlogs.map((blog) => (
                <div
                  key={blog._id}
                  className="bg-card rounded-xl border border-border p-6 hover:shadow-lg transition-all cursor-pointer group"
                  onClick={() => setSelectedBlog(blog)}
                >
                  <div className="mb-3">
                    <span className="px-3 py-1 rounded-full text-xs font-semibold bg-secondary/20 text-secondary">
                      {blog.category}
                    </span>
                  </div>

                  <h3 className="text-xl font-semibold text-foreground mb-2 group-hover:text-primary transition-colors">
                    {blog.title}
                  </h3>

                  <p className="text-sm text-muted-foreground mb-4 line-clamp-3">
                    {blog.excerpt}
                  </p>

                  <div className="flex items-center justify-between text-xs text-muted-foreground-light">
                    <span>{new Date(blog.createdAt).toLocaleDateString()}</span>
                    <span className="text-primary group-hover:underline">
                      Read more →
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </main>
    </div>
  );
}
