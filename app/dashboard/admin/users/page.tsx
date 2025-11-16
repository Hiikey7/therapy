"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { authManager, type User } from "@/lib/auth";
import AdminNav from "@/components/admin/admin-nav";
import { PlusCircle, Search, Trash2 } from "lucide-react";

export default function UsersPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [search, setSearch] = useState("");
  const [pageLoading, setPageLoading] = useState(true);
  const [showCreateTherapistModal, setShowCreateTherapistModal] =
    useState(false);

  const fetchUsers = async () => {
    setPageLoading(true);
    try {
      const response = await fetch("/api/users");
      const data = await response.json();
      if (data.success) {
        setUsers(data.data);
      } else {
        console.error("Failed to fetch users:", data.message);
      }
    } catch (error) {
      console.error("Error fetching users:", error);
    } finally {
      setPageLoading(false);
    }
  };

  useEffect(() => {
    const currentUser = authManager.getCurrentUser();
    if (!currentUser || currentUser.role !== "admin") {
      router.push("/auth/login");
    } else {
      setUser(currentUser);
      fetchUsers();
    }
  }, [router]);

  const handleLogout = () => {
    authManager.logout();
    router.push("/auth/login");
  };

  const handleDeleteUser = (id: string) => {
    if (id === user?.id) {
      alert("Cannot delete your own account");
      return;
    }
    const updated = users.filter((u) => u.id !== id);
    setUsers(updated);
    localStorage.setItem("therapy-platform-users", JSON.stringify(updated));
  };

  const filteredUsers = users.filter(
    (u) =>
      (u.name?.toLowerCase() || "").includes(search.toLowerCase()) ||
      (u.email?.toLowerCase() || "").includes(search.toLowerCase())
  );

  if (pageLoading)
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        Loading...
      </div>
    );

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <AdminNav user={user} onLogout={handleLogout} />

      <main className="flex-1 max-w-4xl mx-auto w-full px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-foreground mb-2">
              User Management
            </h1>
            <p className="text-muted-foreground">
              View and manage all user accounts
            </p>
          </div>
          <button
            onClick={() => setShowCreateTherapistModal(true)}
            className="bg-primary text-primary-foreground px-6 py-3 rounded-lg font-semibold hover:bg-primary-dark transition-colors flex items-center gap-2"
          >
            <PlusCircle className="w-5 h-5" />
            Create User
          </button>
        </div>

        <div className="mb-6 relative">
          <Search className="absolute left-4 top-3 w-5 h-5 text-muted-foreground-light pointer-events-none" />
          <input
            type="text"
            placeholder="Search by name or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-12 pr-4 py-3 rounded-lg border border-border bg-muted placeholder-muted-foreground-light focus:outline-none focus:ring-2 focus:ring-secondary"
          />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">
                  Name
                </th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">
                  Email
                </th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">
                  Role
                </th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">
                  Specialty
                </th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">
                  Joined
                </th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.map((u) => (
                <tr
                  key={u.id}
                  className="border-b border-border-light hover:bg-muted/30 transition-colors"
                >
                  <td className="px-6 py-4 text-sm text-foreground">
                    {u.name || "N/A"}
                  </td>
                  <td className="px-6 py-4 text-sm text-muted-foreground">
                    {u.email}
                  </td>
                  <td className="px-6 py-4 text-sm">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        u.role === "admin"
                          ? "bg-accent/10 text-accent"
                          : u.role === "therapist"
                          ? "bg-secondary/10 text-secondary"
                          : "bg-primary/10 text-primary"
                      }`}
                    >
                      {u.role.charAt(0).toUpperCase() + u.role.slice(1)}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-muted-foreground">
                    {u.role === "therapist" ? u.specialty || "N/A" : "-"}
                  </td>
                  <td className="px-6 py-4 text-sm text-muted-foreground-light">
                    {u.createdAt
                      ? new Date(u.createdAt).toLocaleDateString()
                      : "N/A"}
                  </td>
                  <td className="px-6 py-4 text-sm">
                    <button
                      onClick={() => handleDeleteUser(u.id)}
                      className="text-red-600 hover:text-red-700 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>

      {showCreateTherapistModal && (
        <CreateUserModal
          onClose={() => setShowCreateTherapistModal(false)}
          onUserCreated={fetchUsers}
        />
      )}
    </div>
  );
}

interface CreateUserModalProps {
  onClose: () => void;
  onUserCreated: () => void;
}

function CreateUserModal({ onClose, onUserCreated }: CreateUserModalProps) {
  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
    role: "client" as "admin" | "therapist" | "client",
    specialty: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/admin/users", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "Failed to create user account");
      } else {
        onUserCreated();
        onClose();
      }
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-card rounded-xl p-8 max-w-md w-full shadow-xl">
        <h2 className="text-2xl font-bold text-foreground mb-6">
          Create New User
        </h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              className="block text-sm font-medium text-foreground mb-2"
              htmlFor="username"
            >
              Name
            </label>
            <input
              type="text"
              id="username"
              name="username"
              value={formData.username}
              onChange={handleChange}
              className="w-full px-4 py-3 rounded-lg border border-border bg-muted text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
              placeholder="Enter full name"
              required
            />
          </div>
          <div>
            <label
              className="block text-sm font-medium text-foreground mb-2"
              htmlFor="email"
            >
              Email
            </label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              className="w-full px-4 py-3 rounded-lg border border-border bg-muted text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
              placeholder="Enter email address"
              required
            />
          </div>
          <div>
            <label
              className="block text-sm font-medium text-foreground mb-2"
              htmlFor="password"
            >
              Password
            </label>
            <input
              type="password"
              id="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              className="w-full px-4 py-3 rounded-lg border border-border bg-muted text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
              placeholder="Enter password (min 6 characters)"
              required
              minLength={6}
            />
          </div>
          <div>
            <label
              className="block text-sm font-medium text-foreground mb-2"
              htmlFor="role"
            >
              Role
            </label>
            <select
              id="role"
              name="role"
              value={formData.role}
              onChange={handleChange}
              className="w-full px-4 py-3 rounded-lg border border-border bg-muted text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
              required
            >
              <option value="client">Client</option>
              <option value="therapist">Therapist</option>
              <option value="admin">Admin</option>
            </select>
            <p className="mt-1 text-xs text-muted-foreground">
              {formData.role === "admin" &&
                "Admin users have full access to manage the platform"}
              {formData.role === "therapist" &&
                "Therapists can manage appointments and client sessions"}
              {formData.role === "client" &&
                "Clients can book appointments and track progress"}
            </p>
          </div>

          {formData.role === "therapist" && (
            <div>
              <label
                className="block text-sm font-medium text-foreground mb-2"
                htmlFor="specialty"
              >
                Specialty
              </label>
              <input
                type="text"
                id="specialty"
                name="specialty"
                value={formData.specialty}
                onChange={handleChange}
                className="w-full px-4 py-3 rounded-lg border border-border bg-muted text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                placeholder="e.g., Cognitive Behavioral Therapy, Family Therapy"
                required={formData.role === "therapist"}
              />
              <p className="mt-1 text-xs text-muted-foreground">
                Specify the therapist's area of expertise
              </p>
            </div>
          )}

          {error && (
            <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-3">
              <p className="text-sm text-red-500">{error}</p>
            </div>
          )}

          <div className="flex gap-3 pt-4">
            <button
              type="submit"
              disabled={loading}
              className="flex-1 bg-primary text-primary-foreground py-3 rounded-lg font-semibold hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? "Creating..." : "Create User"}
            </button>
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="flex-1 bg-muted text-foreground py-3 rounded-lg font-semibold hover:bg-muted-foreground/10 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
