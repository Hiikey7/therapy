"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { authManager, type User } from "@/lib/auth";
import ClientNav from "@/components/client/client-nav";
import { UserIcon, Mail, Save } from "lucide-react";

export default function ProfilePage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    countryCode: "+254",
    phoneNumber: "",
  });
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [pageLoading, setPageLoading] = useState(true);

  useEffect(() => {
    const currentUser = authManager.getCurrentUser();
    if (!currentUser || currentUser.role !== "client") {
      router.push("/auth/login");
    } else {
      setUser(currentUser);

      // Parse existing WhatsApp to extract country code and number
      const existingWhatsApp = currentUser.whatsApp || "";
      let countryCode = "+254";
      let phoneNumber = "";

      if (existingWhatsApp) {
        // Try to extract country code (e.g., +254712345678)
        const match = existingWhatsApp.match(/^(\+\d{1,4})(.*)$/);
        if (match) {
          countryCode = match[1];
          phoneNumber = match[2].trim();
        } else {
          phoneNumber = existingWhatsApp;
        }
      }

      setFormData({
        name: currentUser.name,
        email: currentUser.email,
        countryCode,
        phoneNumber,
      });
      setPageLoading(false);
    }
  }, [router]);

  const handleSave = async () => {
    if (!user) return;

    setLoading(true);
    setError("");

    try {
      // Combine country code and phone number
      const whatsApp = formData.countryCode + formData.phoneNumber;

      const response = await fetch(`/api/users/${user.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: formData.name,
          whatsApp: whatsApp,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "Failed to update profile");
        return;
      }

      // Update user in localStorage
      const updatedUser = {
        ...user,
        name: formData.name,
        whatsApp: whatsApp,
      };
      setUser(updatedUser);
      const session = { user: updatedUser, token: `dummy-token-${Date.now()}` };
      localStorage.setItem("therapy-platform-auth", JSON.stringify(session));

      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (err: any) {
      setError(err.message || "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    authManager.logout();
    router.push("/auth/login");
  };

  if (pageLoading)
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        Loading...
      </div>
    );

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <ClientNav user={user} onLogout={handleLogout} />

      <main className="flex-1 max-w-2xl mx-auto w-full px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground">Your Profile</h1>
          <p className="text-muted-foreground">
            Manage your personal information
          </p>
        </div>

        <div className="bg-card rounded-xl border border-border p-8">
          <div className="flex items-center gap-4 mb-8 pb-8 border-b border-border">
            <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
              <UserIcon className="w-8 h-8 text-primary" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Account created</p>
              <p className="font-semibold text-foreground">
                {user?.createdAt
                  ? new Date(user.createdAt).toLocaleDateString()
                  : "N/A"}
              </p>
            </div>
          </div>

          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Full Name
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
                className="w-full px-4 py-3 rounded-lg border border-border bg-muted focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Email
              </label>
              <div className="flex items-center gap-2 px-4 py-3 rounded-lg border border-border bg-muted text-muted-foreground-light">
                <Mail className="w-4 h-4" />
                <span>{formData.email}</span>
              </div>
              <p className="text-xs text-muted-foreground-light mt-2">
                Email cannot be changed
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                WhatsApp Number
              </label>
              <div className="flex gap-2">
                <select
                  value={formData.countryCode}
                  onChange={(e) =>
                    setFormData({ ...formData, countryCode: e.target.value })
                  }
                  className="w-32 px-2 py-3 rounded-lg border border-border bg-muted focus:outline-none focus:ring-2 focus:ring-primary text-sm"
                >
                  <option value="+254">🇰🇪 +254</option>
                  <option value="+1">🇺🇸 +1</option>
                  <option value="+44">🇬🇧 +44</option>
                  <option value="+91">🇮🇳 +91</option>
                  <option value="+234">🇳🇬 +234</option>
                  <option value="+27">🇿🇦 +27</option>
                  <option value="+255">🇹🇿 +255</option>
                  <option value="+256">🇺🇬 +256</option>
                  <option value="+250">🇷🇼 +250</option>
                  <option value="+233">🇬🇭 +233</option>
                </select>
                <input
                  type="tel"
                  value={formData.phoneNumber}
                  onChange={(e) =>
                    setFormData({ ...formData, phoneNumber: e.target.value })
                  }
                  placeholder="712 345 678"
                  pattern="[0-9\s]+"
                  className="flex-1 px-4 py-3 rounded-lg border border-border bg-muted focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
              <p className="text-xs text-muted-foreground-light mt-2">
                For appointment reminders
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Role
              </label>
              <div className="px-4 py-3 rounded-lg border border-border bg-muted text-muted-foreground">
                Client
              </div>
            </div>

            {error && (
              <div className="p-3 rounded-lg bg-red-50 border border-red-200">
                <p className="text-sm text-red-600">{error}</p>
              </div>
            )}

            {saved && (
              <div className="p-3 rounded-lg bg-green-50 border border-green-200">
                <p className="text-sm text-green-700">
                  Profile updated successfully
                </p>
              </div>
            )}

            <button
              onClick={handleSave}
              disabled={loading}
              className="w-full bg-primary text-primary-foreground py-3 rounded-lg font-semibold hover:bg-primary-dark transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <Save className="w-4 h-4" />
              {loading ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
