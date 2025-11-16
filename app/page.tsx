"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { authManager } from "@/lib/auth";
import Link from "next/link";
import { LogIn, UserPlus } from "lucide-react";

export default function HomePage() {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const currentUser = authManager.getCurrentUser();

    // Auto-redirect if already logged in
    if (currentUser) {
      const redirectPath = {
        client: "/dashboard/client",
        therapist: "/dashboard/therapist",
        admin: "/dashboard/admin",
      }[currentUser.role];
      if (redirectPath) {
        router.push(redirectPath);
      }
    }
  }, [router]);

  if (!mounted) return null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-light via-background to-background">
      <div className="max-w-6xl mx-auto px-4 py-20">
        {/* Header */}
        <div className="text-center mb-16">
          <h1 className="text-5xl md:text-6xl font-bold text-foreground mb-6 text-balance">
            Welcome to TherapyHub
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto text-pretty">
            Your comprehensive online therapy platform. Connect with therapists,
            track your wellness journey, and access AI-powered support anytime.
          </p>
        </div>

        {/* Main CTA */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-16 max-w-4xl mx-auto">
          {/* User Sign Up */}
          <Link href="/auth/register" className="block">
            <div className="bg-card rounded-xl border border-border p-8 hover:shadow-lg transition-shadow h-full flex flex-col">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-lg bg-primary/10 mb-6">
                <UserPlus className="w-8 h-8 text-primary" />
              </div>
              <h2 className="text-2xl font-bold text-foreground mb-3">
                Get Started
              </h2>
              <p className="text-muted-foreground mb-6 flex-1">
                Create a client account to begin your wellness journey with AI
                support and therapy sessions.
              </p>
              <button className="w-full bg-primary text-primary-foreground py-3 rounded-lg font-semibold hover:bg-primary-dark transition-colors">
                Sign Up as Client
              </button>
            </div>
          </Link>

          {/* User Login */}
          <Link href="/auth/login" className="block">
            <div className="bg-card rounded-xl border border-border p-8 hover:shadow-lg transition-shadow h-full flex flex-col">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-lg bg-secondary/10 mb-6">
                <LogIn className="w-8 h-8 text-secondary" />
              </div>
              <h2 className="text-2xl font-bold text-foreground mb-3">
                Sign In
              </h2>
              <p className="text-muted-foreground mb-6 flex-1">
                Already have an account? Log in to access your dashboard and
                continue your wellness journey.
              </p>
              <button className="w-full bg-secondary text-secondary-foreground py-3 rounded-lg font-semibold hover:opacity-90 transition-opacity">
                Sign In
              </button>
            </div>
          </Link>
        </div>

        {/* Features */}
        <div className="bg-card rounded-xl border border-border p-12 mb-16">
          <h2 className="text-3xl font-bold text-foreground mb-12 text-center">
            Platform Features
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
            {/* Client Features */}
            <div>
              <h3 className="text-xl font-bold text-primary mb-6">
                For Clients
              </h3>
              <ul className="space-y-4">
                <li className="flex items-start gap-3">
                  <div className="w-2 h-2 rounded-full bg-primary mt-2"></div>
                  <span className="text-muted-foreground">
                    24/7 AI chatbot support for immediate guidance
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <div className="w-2 h-2 rounded-full bg-primary mt-2"></div>
                  <span className="text-muted-foreground">
                    Schedule therapy sessions with licensed therapists
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <div className="w-2 h-2 rounded-full bg-primary mt-2"></div>
                  <span className="text-muted-foreground">
                    Track your wellness progress with detailed reports
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <div className="w-2 h-2 rounded-full bg-primary mt-2"></div>
                  <span className="text-muted-foreground">
                    View past conversations and session notes
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <div className="w-2 h-2 rounded-full bg-primary mt-2"></div>
                  <span className="text-muted-foreground">
                    Update your profile and manage appointments
                  </span>
                </li>
              </ul>
            </div>

            {/* Therapist & Admin Features */}
            <div>
              <h3 className="text-xl font-bold text-secondary mb-6">
                For Therapists & Admins
              </h3>
              <ul className="space-y-4">
                <li className="flex items-start gap-3">
                  <div className="w-2 h-2 rounded-full bg-secondary mt-2"></div>
                  <span className="text-muted-foreground">
                    View client appointments and session history
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <div className="w-2 h-2 rounded-full bg-secondary mt-2"></div>
                  <span className="text-muted-foreground">
                    Record detailed session notes and outcomes
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <div className="w-2 h-2 rounded-full bg-secondary mt-2"></div>
                  <span className="text-muted-foreground">
                    Secure messaging with clients
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <div className="w-2 h-2 rounded-full bg-secondary mt-2"></div>
                  <span className="text-muted-foreground">
                    Manage user accounts and therapist assignments
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <div className="w-2 h-2 rounded-full bg-secondary mt-2"></div>
                  <span className="text-muted-foreground">
                    Monitor platform performance and analytics
                  </span>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Footer */}
        <footer className="mt-20 pt-12 border-t border-border text-center text-muted-foreground text-sm">
          <p>TherapyHub © 2025. Your wellness, our priority.</p>
        </footer>
      </div>
    </div>
  );
}
