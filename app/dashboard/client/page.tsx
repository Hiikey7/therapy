"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { authManager, type User } from "@/lib/auth";
import ClientNav from "@/components/client/client-nav";
import { Calendar, MessageSquare, BookOpen } from "lucide-react";
import Link from "next/link";

interface Blog {
  _id: string;
  title: string;
  content: string;
  author: string;
  createdAt: string;
}

export default function ClientDashboard() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [blogs, setBlogs] = useState<Blog[]>([]);

  useEffect(() => {
    const currentUser = authManager.getCurrentUser();
    if (!currentUser) {
      router.push("/auth/login");
    } else if (currentUser.role !== "client") {
      router.push("/auth/login");
    } else {
      setUser(currentUser);
      fetchBlogs();
      setLoading(false);
    }
  }, [router]);

  const fetchBlogs = async () => {
    try {
      const response = await fetch("/api/blogs");
      const data = await response.json();
      if (data.success) {
        // Get the 3 most recent blogs
        setBlogs(data.data.slice(0, 3));
      }
    } catch (error) {
      console.error("Error fetching blogs:", error);
    }
  };

  const handleLogout = () => {
    authManager.logout();
    router.push("/auth/login");
  };

  if (loading)
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        Loading...
      </div>
    );

  return (
    <div className="min-h-screen bg-background">
      <ClientNav user={user} onLogout={handleLogout} />

      <main className="max-w-6xl mx-auto px-4 py-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-foreground mb-2">
            Welcome back, {user?.name}!
          </h1>
          <p className="text-muted-foreground">
            Your wellness journey continues
          </p>
        </div>

        {/* Quick Actions Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
          <Link href="/dashboard/client/chat" className="block">
            <div className="bg-card rounded-xl p-6 border border-border hover:shadow-lg transition-shadow cursor-pointer h-full">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-lg bg-primary/10 mb-4">
                <MessageSquare className="w-6 h-6 text-primary" />
              </div>
              <h3 className="text-lg font-semibold text-foreground mb-2">
                AI Chatbot
              </h3>
              <p className="text-muted-foreground text-sm">
                Chat with our AI therapist for immediate support
              </p>
            </div>
          </Link>

          <Link href="/dashboard/client/appointments" className="block">
            <div className="bg-card rounded-xl p-6 border border-border hover:shadow-lg transition-shadow cursor-pointer h-full">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-lg bg-secondary/10 mb-4">
                <Calendar className="w-6 h-6 text-secondary" />
              </div>
              <h3 className="text-lg font-semibold text-foreground mb-2">
                Appointments
              </h3>
              <p className="text-muted-foreground text-sm">
                Schedule and manage therapy sessions
              </p>
            </div>
          </Link>
        </div>

        {/* Recent Activity Section */}
        <div className="bg-card rounded-xl border border-border p-6">
          <h2 className="text-2xl font-bold text-foreground mb-6">
            Recent Activity
          </h2>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 rounded-lg bg-muted/30 border border-border-light">
              <div>
                <p className="font-medium text-foreground">Last chat session</p>
                <p className="text-sm text-muted-foreground">
                  2 days ago - 15 minutes
                </p>
              </div>
              <button className="text-primary hover:text-primary-dark transition-colors">
                Continue
              </button>
            </div>
            <div className="flex items-center justify-between p-4 rounded-lg bg-muted/30 border border-border-light">
              <div>
                <p className="font-medium text-foreground">
                  Upcoming appointment
                </p>
                <p className="text-sm text-muted-foreground">
                  Tomorrow at 2:00 PM with Dr. Sarah
                </p>
              </div>
              <button className="text-secondary hover:text-secondary-foreground transition-colors">
                View
              </button>
            </div>
          </div>
        </div>

        {/* Recent Blog Posts Section */}
        <div className="bg-card rounded-xl border border-border p-6 mt-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-foreground">
              Recent Blog Posts
            </h2>
            <Link
              href="/dashboard/client/blog"
              className="text-primary hover:text-primary-dark transition-colors text-sm font-medium"
            >
              View All →
            </Link>
          </div>

          {blogs.length === 0 ? (
            <div className="text-center py-8">
              <BookOpen className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
              <p className="text-muted-foreground">
                No blog posts available yet
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {blogs.map((blog) => (
                <Link
                  key={blog._id}
                  href="/dashboard/client/blog"
                  className="block group"
                >
                  <div className="bg-muted/30 rounded-lg border border-border p-4 hover:shadow-md transition-all h-full">
                    <div className="flex items-center gap-2 mb-3">
                      <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                        <BookOpen className="w-4 h-4 text-primary" />
                      </div>
                      <span className="text-xs text-muted-foreground">
                        {new Date(blog.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <h3 className="font-semibold text-foreground mb-2 group-hover:text-primary transition-colors line-clamp-2">
                      {blog.title}
                    </h3>
                    <p className="text-sm text-muted-foreground line-clamp-3 mb-3">
                      {blog.content}
                    </p>
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-muted-foreground">
                        By {blog.author}
                      </span>
                      <span className="text-primary text-sm font-medium group-hover:translate-x-1 transition-transform">
                        Read more →
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
