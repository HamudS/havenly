"use client";

import { useState, Suspense, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";

function AuthContent() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const { signInWithMagicLink, signInWithGoogle, user, loading: authLoading } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();

  // Redirect if already authenticated
  useEffect(() => {
    if (!authLoading && user) {
      const next = searchParams.get("next") || "/dashboard";
      router.push(next);
    }
  }, [user, authLoading, router, searchParams]);

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setMessage("");

    const result = await signInWithMagicLink(email);
    
    if (result.success) {
      setMessage("Magic link sent! Check your email to continue.");
    } else {
      setError(result.error || "Something went wrong. Please try again.");
    }
    
    setLoading(false);
  };

  const handleGoogleSignIn = async () => {
    setLoading(true);
    setError("");
    setMessage("");

    const result = await signInWithGoogle();
    
    if (!result.success) {
      setError(result.error || "Something went wrong. Please try again.");
      setLoading(false);
    }
    // If successful, the page will redirect via OAuth flow
  };

  // Parse URL error parameter
  const urlError = searchParams.get("error");
  const getErrorMessage = (errorCode: string | null): string | null => {
    if (!errorCode) return null;
    
    const errorMessages: Record<string, string> = {
      'verification_failed': 'Unable to verify your email. Please try again.',
      'authentication_failed': 'Authentication failed. Please try again.',
      'no_code': 'Invalid authentication link. Please request a new one.',
      'no_session': 'Session could not be created. Please try again.',
      'callback_failed': 'Authentication callback failed. Please try again.',
      'access_denied': 'Access was denied. Please try again.',
    };
    
    return errorMessages[errorCode] || `Authentication error: ${errorCode}`;
  };

  const displayError = error || getErrorMessage(urlError);

  // Show loading while checking auth state
  if (authLoading) {
    return (
      <div className="bg-[#FAF9F7] dark:bg-dark-bg min-h-screen flex items-center justify-center transition-colors duration-200">
        <div className="text-center">
          <div className="w-12 h-12 rounded-full bg-[#a8c2b5]/20 flex items-center justify-center mx-auto mb-4">
            <span className="material-symbols-outlined text-[#a8c2b5] animate-pulse">
              spa
            </span>
          </div>
          <p className="text-[#757575] dark:text-dark-text-secondary text-sm">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#FAF9F7] dark:bg-dark-bg min-h-screen flex flex-col items-center justify-center overflow-x-hidden relative font-inter transition-colors duration-200">
      {/* Floating Background Elements */}
      <div className="absolute top-[-10%] left-[-5%] w-[400px] h-[400px] bg-[#a8c2b5]/10 dark:bg-[#a8c2b5]/5 rounded-full blur-[100px] pointer-events-none animate-float opacity-60"></div>
      <div
        className="absolute bottom-[-10%] right-[-5%] w-[300px] h-[300px] bg-[#a8c2b5]/10 dark:bg-[#a8c2b5]/5 rounded-full blur-[80px] pointer-events-none animate-float opacity-60"
        style={{ animationDelay: "2s" }}
      ></div>

      {/* Main Content */}
      <div className="w-full max-w-[480px] px-6 py-12 relative z-10 flex flex-col items-center">
        {/* Logo */}
        <div className="mb-10 flex flex-col items-center gap-3">
          <div className="size-12 rounded-full bg-white dark:bg-dark-card shadow-sm flex items-center justify-center text-[#a8c2b5]">
            <span className="material-symbols-outlined text-3xl">
              spa
            </span>
          </div>
          <h1 className="text-[#4A4A4A] dark:text-dark-text-primary text-xl font-medium tracking-wide">
            Havenly
          </h1>
        </div>

        {/* Auth Form */}
        <div className="w-full flex flex-col items-center p-8 bg-white/50 dark:bg-dark-card/50 rounded-xl border border-[#a8c2b5]/20 dark:border-dark-border shadow-[0_2px_10px_rgba(168,194,181,0.1)] dark:shadow-dark-card backdrop-blur-sm">
          <p className="text-[#757575] dark:text-dark-text-secondary text-sm mb-4 text-center">
            Welcome, we understand this journey can be a lot.
          </p>
          <h2 className="text-[#4A4A4A] dark:text-dark-text-primary text-[24px] font-medium leading-tight text-center mb-8">
            Let&apos;s get you settled
          </h2>

          {/* Error Messages */}
          {displayError && (
            <div className="w-full mb-6 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
              <p className="text-red-700 dark:text-red-400 text-sm">{displayError}</p>
            </div>
          )}

          {/* Success Message */}
          {message && (
            <div className="w-full mb-6 p-3 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
              <p className="text-green-700 dark:text-green-400 text-sm">{message}</p>
            </div>
          )}

          {/* Google Sign In */}
          <button
            onClick={handleGoogleSignIn}
            disabled={loading}
            className="w-full h-[52px] rounded-full bg-white dark:bg-dark-elevated hover:bg-gray-50 dark:hover:bg-dark-border active:scale-[0.98] transition-all duration-200 flex items-center justify-center gap-2 group shadow-sm border border-[#e8e5e1] dark:border-dark-border mb-6 disabled:opacity-50 disabled:cursor-not-allowed"
            type="button"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
              />
            </svg>
            <span className="text-[#4A4A4A] dark:text-dark-text-primary text-[16px] font-medium tracking-wide">
              {loading ? "Signing in..." : "Sign in with Google"}
            </span>
          </button>

          {/* Divider */}
          <div className="relative w-full mb-6">
            <div
              aria-hidden="true"
              className="absolute inset-0 flex items-center"
            >
              <div className="w-full border-t border-[#e8e5e1] dark:border-dark-border"></div>
            </div>
            <div className="relative flex justify-center">
              <span className="bg-white dark:bg-dark-card px-2 text-sm text-[#757575] dark:text-dark-text-secondary">Or</span>
            </div>
          </div>

          {/* Email Form */}
          <form
            onSubmit={handleEmailSubmit}
            className="w-full flex flex-col gap-5"
          >
            <div className="group relative">
              <div className="absolute left-5 top-1/2 -translate-y-1/2 text-[#9a9a9a] dark:text-dark-text-muted pointer-events-none">
                <span className="material-symbols-outlined text-[20px]">
                  mail
                </span>
              </div>
              <input
                className="w-full rounded-full border border-[#e8e5e1] dark:border-dark-border bg-white dark:bg-dark-elevated h-[56px] pl-12 pr-6 text-[16px] text-[#4A4A4A] dark:text-dark-text-primary placeholder:text-[#9a9a9a] dark:placeholder:text-dark-text-muted focus:outline-none focus:ring-4 focus:ring-[#a8c2b5]/20 focus:border-[#a8c2b5] transition-all duration-300 shadow-sm"
                placeholder="Enter your email"
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={loading}
                autoComplete="email"
              />
            </div>
            <button
              className="w-full h-[52px] rounded-full bg-[#a8c2b5] hover:bg-[#97b3a4] active:scale-[0.98] transition-all duration-200 flex items-center justify-center gap-2 group shadow-[0_4px_20px_-2px_rgba(168,194,181,0.15)] mt-2 disabled:opacity-50 disabled:cursor-not-allowed"
              type="submit"
              disabled={loading || !email}
            >
              <span className="text-white text-[16px] font-semibold tracking-wide">
                {loading ? "Sending..." : "Continue with Email"}
              </span>
              <span className="material-symbols-outlined text-white text-[18px] group-hover:translate-x-1 transition-transform">
                arrow_forward
              </span>
            </button>
          </form>

          <p className="text-[#757575] dark:text-dark-text-secondary text-[14px] font-normal mt-8 text-center max-w-xs leading-relaxed">
            We&apos;ll send you a magic link to sign in securely.
          </p>
        </div>
      </div>

      {/* Footer Links */}
      <div className="absolute bottom-6 w-full text-center">
        <div className="flex justify-center gap-6 text-xs text-[#9a9a9a] dark:text-dark-text-muted">
          <Link className="hover:text-[#a8c2b5] transition-colors" href="/privacy">
            Privacy
          </Link>
          <a className="hover:text-[#a8c2b5] transition-colors" href="#">
            Terms
          </a>
          <a className="hover:text-[#a8c2b5] transition-colors" href="#">
            Help
          </a>
        </div>
      </div>
    </div>
  );
}

export default function AuthPage() {
  return (
    <Suspense
      fallback={
        <div className="bg-[#FAF9F7] dark:bg-dark-bg min-h-screen flex items-center justify-center transition-colors duration-200">
          <div className="text-center">
            <div className="w-12 h-12 rounded-full bg-[#a8c2b5]/20 flex items-center justify-center mx-auto mb-4">
              <span className="material-symbols-outlined text-[#a8c2b5] animate-pulse">
                spa
              </span>
            </div>
            <p className="text-[#757575] dark:text-dark-text-secondary text-sm">Loading...</p>
          </div>
        </div>
      }
    >
      <AuthContent />
    </Suspense>
  );
}
