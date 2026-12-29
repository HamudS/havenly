"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useRef, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useTheme } from "@/contexts/ThemeContext";

interface NavbarProps {
  showBack?: boolean;
}

export function Navbar({ showBack = true }: NavbarProps) {
  const router = useRouter();
  const { signOut } = useAuth();
  const { resolvedTheme, toggleTheme } = useTheme();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSignOut = async () => {
    await signOut();
    router.push("/auth");
  };

  return (
    <header className="w-full hv-glass-bar sticky top-0 z-30">
      <div className="max-w-[960px] mx-auto px-4 sm:px-6 py-3 flex items-center justify-between">
        {/* Left - Back button OR Logo (on dashboard) */}
        <div className="flex items-center">
          {showBack ? (
            <button
              onClick={() => router.back()}
              aria-label="Go back"
              className="size-10 rounded-full hv-card flex items-center justify-center hover:scale-105 transition-all cursor-pointer text-muted dark:text-dark-text-secondary"
            >
              <span className="material-symbols-outlined text-xl">arrow_back</span>
            </button>
          ) : (
            <Link href="/dashboard" className="flex items-center gap-2">
              <div className="size-9 rounded-2xl hv-hero-action flex items-center justify-center">
                <span className="material-symbols-outlined text-lg relative z-10">spa</span>
              </div>
              <span className="font-display text-ink dark:text-dark-text-primary text-xl font-semibold tracking-tight">Havenly</span>
            </Link>
          )}
        </div>

        {/* Center - Logo (only when showing back button) */}
        {showBack && (
          <Link href="/dashboard" className="flex items-center gap-2">
            <div className="size-9 rounded-2xl hv-hero-action flex items-center justify-center">
              <span className="material-symbols-outlined text-lg relative z-10">spa</span>
            </div>
            <span className="font-display text-ink dark:text-dark-text-primary text-xl font-semibold tracking-tight">Havenly</span>
          </Link>
        )}

        {/* Right - Theme toggle and Profile dropdown */}
        <div className="flex items-center gap-2">
          {/* Theme Toggle */}
          <button
            onClick={toggleTheme}
            className="size-10 rounded-full hv-card flex items-center justify-center text-sage-ink hover:scale-105 transition-all cursor-pointer"
            aria-label={`Switch to ${resolvedTheme === 'light' ? 'dark' : 'light'} mode`}
          >
            <span className="material-symbols-outlined text-xl">
              {resolvedTheme === 'light' ? 'dark_mode' : 'light_mode'}
            </span>
          </button>

          {/* Profile dropdown */}
          <div className="relative" ref={dropdownRef}>
            <button
              onClick={() => setDropdownOpen(!dropdownOpen)}
              aria-label="Open the menu"
              className="size-10 rounded-full hv-card flex items-center justify-center text-sage-ink hover:scale-105 transition-all cursor-pointer"
            >
              <span className="material-symbols-outlined text-xl">person</span>
            </button>

            {/* Dropdown Menu */}
            {dropdownOpen && (
              <div className="absolute right-0 top-12 w-52 hv-card !rounded-2xl py-2 z-40 hv-fade-up">
                <Link
                  href="/profile"
                  onClick={() => setDropdownOpen(false)}
                  className="flex items-center gap-3 px-4 py-3 text-ink dark:text-dark-text-primary hover:bg-cream dark:hover:bg-dark-elevated transition-colors"
                >
                  <span className="material-symbols-outlined text-sage-ink text-xl">settings</span>
                  <span className="text-sm font-medium">Profile</span>
                </Link>
                <Link
                  href="/history"
                  onClick={() => setDropdownOpen(false)}
                  className="flex items-center gap-3 px-4 py-3 text-ink dark:text-dark-text-primary hover:bg-cream dark:hover:bg-dark-elevated transition-colors"
                >
                  <span className="material-symbols-outlined text-sage-ink text-xl">history</span>
                  <span className="text-sm font-medium">History</span>
                </Link>
                <div className="h-px bg-line dark:bg-dark-border my-1 mx-3"></div>
                <button
                  onClick={handleSignOut}
                  className="w-full flex items-center gap-3 px-4 py-3 text-red-500 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                >
                  <span className="material-symbols-outlined text-xl">logout</span>
                  <span className="text-sm font-medium">Log out</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
