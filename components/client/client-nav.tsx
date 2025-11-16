"use client";

import type { User } from "@/lib/auth";
import Link from "next/link";
import { Menu, X, LogOut, Settings } from "lucide-react";
import { useState } from "react";

interface ClientNavProps {
  user: User | null;
  onLogout: () => void;
}

export default function ClientNav({ user, onLogout }: ClientNavProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { label: "Dashboard", href: "/dashboard/client" },
    { label: "Chat", href: "/dashboard/client/chat" },
    { label: "Appointments", href: "/dashboard/client/appointments" },
    { label: "Resources", href: "/dashboard/client/blog" },
    { label: "Profile", href: "/dashboard/client/profile" },
  ];

  return (
    <nav className="bg-card border-b border-border sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link
            href="/dashboard/client"
            className="font-bold text-xl text-primary"
          >
            TherapyHub
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-6">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="text-muted-foreground hover:text-foreground transition-colors text-sm font-medium"
              >
                {item.label}
              </Link>
            ))}
          </div>

          {/* User Menu */}
          <div className="hidden md:flex items-center gap-4">
            <Link
              href="/dashboard/client/profile"
              className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
            >
              <Settings className="w-4 h-4" />
            </Link>
            <button
              onClick={onLogout}
              className="flex items-center gap-2 text-sm text-red-600 hover:text-red-700 transition-colors"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="md:hidden text-foreground"
          >
            {mobileOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* Mobile Navigation */}
        {mobileOpen && (
          <div className="md:hidden pb-4 space-y-2">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="block px-4 py-2 text-muted-foreground hover:text-foreground transition-colors text-sm"
                onClick={() => setMobileOpen(false)}
              >
                {item.label}
              </Link>
            ))}
            <button
              onClick={() => {
                onLogout();
                setMobileOpen(false);
              }}
              className="w-full text-left px-4 py-2 text-red-600 hover:text-red-700 transition-colors text-sm"
            >
              Logout
            </button>
          </div>
        )}
      </div>
    </nav>
  );
}
