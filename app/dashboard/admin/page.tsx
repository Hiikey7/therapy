"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { authManager, type User } from "@/lib/auth";
import AdminNav from "@/components/admin/admin-nav";
import { Users, UserCheck, BarChart3 } from "lucide-react";
import Link from "next/link";

export default function AdminDashboard() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [allUsers, setAllUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUsers = async () => {
      const currentUser = authManager.getCurrentUser();
      if (!currentUser) {
        router.push("/auth/login");
      } else if (currentUser.role !== "admin") {
        router.push("/auth/login");
      } else {
        setUser(currentUser);
        try {
          const response = await fetch("/api/users");
          const data = await response.json();
          if (data.success) {
            setAllUsers(data.data);
          } else {
            console.error("Failed to fetch users:", data.message);
          }
        } catch (error) {
          console.error("Error fetching users:", error);
        } finally {
          setLoading(false);
        }
      }
    };

    fetchUsers();
  }, [router]);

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

  const stats = {
    totalUsers: allUsers.length,
    clients: allUsers.filter((u) => u.role === "client").length,
    therapists: allUsers.filter((u) => u.role === "therapist").length,
    admins: allUsers.filter((u) => u.role === "admin").length,
  };

  return (
    <div className="min-h-screen bg-background">
      <AdminNav user={user} onLogout={handleLogout} />

      <main className="max-w-6xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-foreground mb-2">
            Admin Dashboard
          </h1>
          <p className="text-muted-foreground">
            System management and oversight
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-12">
          <div className="bg-card rounded-xl border border-border p-6">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-lg bg-primary/10 mb-4">
              <Users className="w-6 h-6 text-primary" />
            </div>
            <p className="text-muted-foreground text-sm mb-2">Total Users</p>
            <p className="text-3xl font-bold text-foreground">
              {stats.totalUsers}
            </p>
          </div>

          <div className="bg-card rounded-xl border border-border p-6">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-lg bg-secondary/10 mb-4">
              <Users className="w-6 h-6 text-secondary" />
            </div>
            <p className="text-muted-foreground text-sm mb-2">Clients</p>
            <p className="text-3xl font-bold text-foreground">
              {stats.clients}
            </p>
          </div>

          <div className="bg-card rounded-xl border border-border p-6">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-lg bg-accent/10 mb-4">
              <UserCheck className="w-6 h-6 text-accent" />
            </div>
            <p className="text-muted-foreground text-sm mb-2">Therapists</p>
            <p className="text-3xl font-bold text-foreground">
              {stats.therapists}
            </p>
          </div>

          <div className="bg-card rounded-xl border border-border p-6">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-lg bg-primary/10 mb-4">
              <BarChart3 className="w-6 h-6 text-primary" />
            </div>
            <p className="text-muted-foreground text-sm mb-2">Admins</p>
            <p className="text-3xl font-bold text-foreground">{stats.admins}</p>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
          <Link href="/dashboard/admin/users" className="block">
            <div className="bg-card rounded-xl border border-border p-6 hover:shadow-lg transition-shadow cursor-pointer h-full">
              <h3 className="text-lg font-semibold text-foreground mb-2">
                Manage Users
              </h3>
              <p className="text-muted-foreground text-sm mb-4">
                View, edit, and delete user accounts
              </p>
              <button className="text-primary hover:text-primary-dark transition-colors font-medium text-sm">
                Go to Users →
              </button>
            </div>
          </Link>

          <Link href="/dashboard/admin/therapists" className="block">
            <div className="bg-card rounded-xl border border-border p-6 hover:shadow-lg transition-shadow cursor-pointer h-full">
              <h3 className="text-lg font-semibold text-foreground mb-2">
                Create Therapist Accounts
              </h3>
              <p className="text-muted-foreground text-sm mb-4">
                Assign therapist roles to qualified professionals
              </p>
              <button className="text-secondary hover:opacity-80 transition-opacity font-medium text-sm">
                Go to Therapists →
              </button>
            </div>
          </Link>

          <Link href="/dashboard/admin/reports" className="block">
            <div className="bg-card rounded-xl border border-border p-6 hover:shadow-lg transition-shadow cursor-pointer h-full">
              <h3 className="text-lg font-semibold text-foreground mb-2">
                View Reports
              </h3>
              <p className="text-muted-foreground text-sm mb-4">
                Monitor system performance and usage statistics
              </p>
              <button className="text-accent hover:opacity-80 transition-opacity font-medium text-sm">
                Go to Reports →
              </button>
            </div>
          </Link>

          <Link href="/dashboard/admin/settings" className="block">
            <div className="bg-card rounded-xl border border-border p-6 hover:shadow-lg transition-shadow cursor-pointer h-full">
              <h3 className="text-lg font-semibold text-foreground mb-2">
                System Settings
              </h3>
              <p className="text-muted-foreground text-sm mb-4">
                Configure platform settings and configurations
              </p>
              <button className="text-primary hover:text-primary-dark transition-colors font-medium text-sm">
                Go to Settings →
              </button>
            </div>
          </Link>
        </div>

        {/* Recent Activity */}
        <div className="bg-card rounded-xl border border-border p-6">
          <h2 className="text-2xl font-bold text-foreground mb-6">
            Recent Activity
          </h2>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 rounded-lg bg-muted/30 border border-border-light hover:bg-muted/50 transition-colors">
              <div className="flex items-center gap-3">
                <div className="w-3 h-3 rounded-full bg-primary"></div>
                <p className="text-foreground text-sm">
                  New client registration
                </p>
              </div>
              <p className="text-xs text-muted-foreground-light">2 hours ago</p>
            </div>
            <div className="flex items-center justify-between p-4 rounded-lg bg-muted/30 border border-border-light hover:bg-muted/50 transition-colors">
              <div className="flex items-center gap-3">
                <div className="w-3 h-3 rounded-full bg-secondary"></div>
                <p className="text-foreground text-sm">
                  Therapist Dr. Michael Chen created
                </p>
              </div>
              <p className="text-xs text-muted-foreground-light">1 day ago</p>
            </div>
            <div className="flex items-center justify-between p-4 rounded-lg bg-muted/30 border border-border-light hover:bg-muted/50 transition-colors">
              <div className="flex items-center gap-3">
                <div className="w-3 h-3 rounded-full bg-accent"></div>
                <p className="text-foreground text-sm">
                  System backup completed
                </p>
              </div>
              <p className="text-xs text-muted-foreground-light">3 days ago</p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
