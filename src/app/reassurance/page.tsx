"use client";

import { useState, useEffect, useCallback, Suspense, useRef } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { useBabyProfile } from "@/hooks/useBabyProfile";
import { ReassuranceDisclaimer } from "@/components/MedicalDisclaimer";

interface ReassuranceResponse {
  label?: string;
  closing?: string;
  reassurance: string;
  explanation?: string;
  suggestion?: {
    title: string;
    description: string;
  };
  disclaimer: {
    title: string;
    message: string;
  };
  context: {
    babyAgeWeeks: number;
    feedingType: string;
    recentPatterns: {
      feedsLast24h: number;
      napsLast24h: number;
      criesLast24h: number;
    };
  };
}

interface ExpandedSections {
  [key: string]: boolean;
}

function ReassuranceContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { data: babyProfileData } = useBabyProfile();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [response, setResponse] = useState<ReassuranceResponse | null>(null);
  const [expandedSections, setExpandedSections] = useState<ExpandedSections>({
    explanation: true,
    context: false,
  });
  const hasFetchedRef = useRef(false);
  const lastMomentIdRef = useRef<string | null>(null);

  // Calculate baby age in weeks
  const babyAgeWeeks = babyProfileData?.baby?.birthDate
    ? Math.floor(
        (Date.now() - new Date(babyProfileData.baby.birthDate).getTime()) /
          (1000 * 60 * 60 * 24 * 7),
      )
    : 0;

  const babyName = babyProfileData?.baby?.name;

  const fetchReassurance = useCallback(
    async (
      generate: boolean = false,
      secondary: boolean = false,
      momentContext?: {
        category?: string;
        textSnapshot?: string;
        momentId?: string;
      },
    ) => {
      setLoading(true);
      setError(null);

      try {
        // Use secondary endpoint for "Is today okay?" requests
        // Use POST with moment context when we have context
        let endpoint: string;
        let method: string;
        let body: string | undefined;

        if (secondary) {
          endpoint = "/api/reassurance/secondary";
          method = "POST";
        } else if (momentContext?.category && momentContext?.textSnapshot) {
          endpoint = "/api/reassurance/generate?generate=true";
          method = "POST";
          body = JSON.stringify(momentContext);
        } else {
          endpoint = `/api/reassurance/generate?generate=${generate}`;
          method = "GET";
        }

        const res = await fetch(endpoint, {
          method,
          headers: { "Content-Type": "application/json" },
          ...(body && { body }),
        });

        if (!res.ok) {
          const errorData = await res.json();
          throw new Error(errorData.error || "Failed to get reassurance");
        }

        const data = await res.json();
        setResponse(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Something went wrong");
      } finally {
        setLoading(false);
      }
    },
    [], // Keep empty - this function doesn't depend on external state
  );

  useEffect(() => {
    // Read all params directly from URL
    const urlMomentId = searchParams.get("momentId");
    const urlCategory = searchParams.get("category");
    const urlText = searchParams.get("text");
    const urlShouldGenerate = searchParams.get("generate") === "true";
    const urlIsSecondary = searchParams.get("secondary") === "true";

    // Reset if this is a new moment (different momentId)
    if (urlMomentId && urlMomentId !== lastMomentIdRef.current) {
      hasFetchedRef.current = false;
      lastMomentIdRef.current = urlMomentId;
    }

    // If we already fetched for this moment, don't fetch again
    if (hasFetchedRef.current) {
      return;
    }

    hasFetchedRef.current = true;

    // Build moment context directly from URL params (no need to fetch!)
    let momentContext:
      | { category?: string; textSnapshot?: string; momentId?: string }
      | undefined;
    if (urlCategory && urlText) {
      momentContext = {
        category: urlCategory,
        textSnapshot: urlText,
        momentId: urlMomentId || undefined,
      };
    }

    // Determine if we should generate fresh content
    const shouldGenerateFresh = urlShouldGenerate || !!momentContext;

    // Call fetch with the moment context directly
    fetchReassurance(shouldGenerateFresh, urlIsSecondary, momentContext).then(
      () => {
        // Clear the params from URL AFTER fetch completes to prevent regeneration on reload
        if (typeof window !== "undefined") {
          const url = new URL(window.location.href);
          url.searchParams.delete("generate");
          url.searchParams.delete("secondary");
          url.searchParams.delete("momentId");
          url.searchParams.delete("category");
          url.searchParams.delete("text");
          window.history.replaceState({}, "", url.pathname);
        }
      },
    );
  }, [fetchReassurance, searchParams]);

  const toggleSection = (section: string) => {
    setExpandedSections((prev) => ({
      ...prev,
      [section]: !prev[section],
    }));
  };

  // Parse the reassurance content - extract opening sentence and rest
  const parseReassurance = (text: string) => {
    if (!text) return { opening: "", rest: "" };

    // Remove disclaimer if present (both formats)
    let cleanText = text.replace(/\n\n\*[^*]+\*$/, "").trim();
    cleanText = cleanText.replace(/\*Please remember[^*]+\*/gi, "").trim();
    // Remove any markdown bold markers
    cleanText = cleanText.replace(/\*\*/g, "").replace(/\*/g, "");

    // Split into sentences
    const sentences = cleanText.split(/(?<=[.!?])\s+/);

    if (sentences.length <= 1) {
      return { opening: cleanText, rest: "" };
    }

    // First sentence as opening (bold), rest as normal text
    const opening = sentences[0];
    const rest = sentences.slice(1).join(" ");

    return { opening, rest };
  };

  if (loading) {
    return (
      <div className="bg-transparent dark:bg-transparent min-h-screen flex items-center justify-center font-inter transition-colors duration-200">
        <div className="text-center">
          <div className="w-16 h-16 rounded-[1.25rem] hv-hero-action flex items-center justify-center mx-auto mb-4">
            <span className="material-symbols-outlined text-3xl animate-pulse relative z-10">
              favorite
            </span>
          </div>
          <p className="text-muted dark:text-dark-text-secondary text-base">
            Finding your calm...
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-transparent dark:bg-transparent min-h-screen flex flex-col items-center justify-center font-inter px-6 transition-colors duration-200">
        <div className="w-full max-w-[480px] text-center">
          <div className="w-16 h-16 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center mx-auto mb-4">
            <span className="material-symbols-outlined text-red-500 dark:text-red-400 text-3xl">
              error
            </span>
          </div>
          <h2 className="text-ink dark:text-dark-text-primary text-xl font-semibold mb-2">
            Something went wrong
          </h2>
          <p className="text-muted dark:text-dark-text-secondary text-base mb-6">
            {error}
          </p>
          <button
            onClick={() => fetchReassurance(true)}
            className="hv-btn-primary px-7 py-3 rounded-full font-semibold"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  const { opening, rest } = parseReassurance(response?.reassurance || "");

  return (
    <div className="bg-transparent dark:bg-transparent min-h-screen flex flex-col font-inter transition-colors duration-200">
      {/* Custom Header with Back Navigation and User Context */}
      <header className="sticky top-0 z-30 hv-glass-bar">
        <div className="w-full max-w-[640px] mx-auto px-5 py-3 flex items-center justify-between">
          {/* Back Navigation */}
          <button
            onClick={() => router.push("/dashboard")}
            className="hv-card !rounded-full flex items-center gap-1.5 pl-3 pr-4 h-10 text-muted dark:text-dark-text-secondary hover:text-ink dark:hover:text-dark-text-primary transition-colors"
            aria-label="Back to dashboard"
          >
            <span className="material-symbols-outlined text-xl">
              arrow_back
            </span>
            <span className="text-sm font-medium">Back</span>
          </button>

          {/* User Context */}
          <div className="flex items-center gap-3">
            {babyName && (
              <div className="text-right">
                <p className="text-sm font-semibold text-ink dark:text-dark-text-primary">
                  {babyName}
                </p>
                <p className="text-xs text-muted dark:text-dark-text-secondary">
                  {babyAgeWeeks} week{babyAgeWeeks !== 1 ? "s" : ""} old
                </p>
              </div>
            )}
            <div className="w-10 h-10 rounded-2xl hv-tile-feed flex items-center justify-center">
              <span className="material-symbols-outlined text-peach text-xl">
                child_care
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-[640px] mx-auto px-5 py-6 flex flex-col gap-4">
        {/* Main Reassurance Hero Section */}
        <section className="hv-hero-action rounded-[2rem] p-6 md:p-8 relative hv-fade-up">
          {/* Disclaimer Tooltip */}
          {response?.disclaimer && (
            <div className="absolute top-4 right-4 group z-20">
              <button aria-label="About this guidance" className="size-9 rounded-full bg-white/20 backdrop-blur flex items-center justify-center text-white hover:bg-white/30 transition-colors">
                <span className="material-symbols-outlined text-lg">info</span>
              </button>
              <div className="absolute right-0 top-10 w-64 p-3 bg-white dark:bg-dark-elevated rounded-lg shadow-lg border border-line dark:border-dark-border opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-20">
                <p className="text-muted dark:text-dark-text-secondary text-xs leading-relaxed">
                  {response.disclaimer.message}
                </p>
              </div>
            </div>
          )}

          <div className="relative z-10 inline-flex items-center gap-2 mb-5 rounded-full bg-white/20 backdrop-blur px-3 py-1.5">
            <span className="material-symbols-outlined filled text-white text-base animate-pulse">
              favorite
            </span>
            <span className="text-white text-xs font-semibold tracking-[0.14em] uppercase">
              {response?.label ?? "All is well"}
            </span>
          </div>

          <h1 className="relative z-10 text-[1.75rem] md:text-[2rem] font-semibold leading-[1.15] text-white mb-3 pr-6">
            {opening || "You're doing a wonderful job."}
          </h1>

          {rest && (
            <p className="relative z-10 text-white/90 text-[16px] md:text-[17px] leading-relaxed font-normal">
              {rest}
            </p>
          )}
        </section>

        {/* Expandable Explanation Section */}
        <section className="hv-card overflow-hidden hv-fade-up hv-delay-1">
          <button
            onClick={() => toggleSection("explanation")}
            className="w-full flex items-center justify-between px-5 py-4 hover:bg-white/40 dark:hover:bg-white/5 transition-colors"
          >
            <div className="flex items-center gap-4">
              <span className="size-10 rounded-2xl hv-tile-sleep flex items-center justify-center">
                <span className="material-symbols-outlined text-lavender text-xl">
                  help_outline
                </span>
              </span>
              <span className="font-display text-lg font-semibold text-ink dark:text-dark-text-primary text-left">
                Why is this happening?
              </span>
            </div>
            <span
              className={`material-symbols-outlined text-muted dark:text-dark-text-secondary text-2xl transition-transform ${
                expandedSections.explanation ? "rotate-180" : ""
              }`}
            >
              expand_more
            </span>
          </button>

          {expandedSections.explanation && (
            <div className="px-5 pb-6">
              <div className="h-px w-full bg-line dark:bg-dark-border mb-5"></div>
              <p className="text-[15px] md:text-[16px] leading-7 text-ink dark:text-dark-text-primary">
                {response?.explanation ||
                  "Every baby develops at their own pace. What you're experiencing is a natural part of your baby's growth journey. These moments, while sometimes challenging, are signs that your little one is learning and adapting to the world around them."}
              </p>
            </div>
          )}
        </section>

        {/* Your Day So Far Section */}
        {response?.context?.recentPatterns &&
          (response.context.recentPatterns.feedsLast24h > 0 ||
            response.context.recentPatterns.napsLast24h > 0 ||
            response.context.recentPatterns.criesLast24h > 0) && (
            <section className="hv-card overflow-hidden hv-fade-up hv-delay-2">
              <button
                onClick={() => toggleSection("context")}
                className="w-full px-5 py-4 flex items-center justify-between hover:bg-white/40 dark:hover:bg-white/5 transition-colors"
              >
                <div className="flex items-center gap-4">
                  <span className="size-10 rounded-2xl hv-tile-uncertain flex items-center justify-center">
                    <span className="material-symbols-outlined text-sage-ink text-xl">
                      insights
                    </span>
                  </span>
                  <span className="font-display text-lg font-semibold text-ink dark:text-dark-text-primary">
                    Your Day So Far
                  </span>
                </div>
                <span
                  className={`material-symbols-outlined text-muted dark:text-dark-text-secondary text-2xl transition-transform ${
                    expandedSections.context ? "rotate-180" : ""
                  }`}
                >
                  expand_more
                </span>
              </button>

              {expandedSections.context && (
                <div className="px-4 sm:px-6 pb-6">
                  <div className="h-px w-full bg-line dark:bg-dark-border mb-5"></div>
                  <div className="grid grid-cols-3 gap-2 sm:gap-4">
                    <div className="text-center p-3 sm:p-4 rounded-2xl bg-white/70 dark:bg-dark-elevated/70 border border-line/70 dark:border-dark-border">
                      <div className="size-9 sm:size-10 rounded-xl hv-tile-feed flex items-center justify-center mx-auto mb-2 text-peach">
                        <span className="material-symbols-outlined text-lg sm:text-xl">
                          local_drink
                        </span>
                      </div>
                      <p className="font-display text-ink dark:text-dark-text-primary text-2xl font-semibold">
                        {response.context.recentPatterns.feedsLast24h}
                      </p>
                      <p className="text-muted dark:text-dark-text-secondary text-xs">
                        Feeds
                      </p>
                    </div>
                    <div className="text-center p-3 sm:p-4 rounded-2xl bg-white/70 dark:bg-dark-elevated/70 border border-line/70 dark:border-dark-border">
                      <div className="size-9 sm:size-10 rounded-xl hv-tile-sleep flex items-center justify-center mx-auto mb-2 text-lavender">
                        <span className="material-symbols-outlined text-lg sm:text-xl">
                          bedtime
                        </span>
                      </div>
                      <p className="font-display text-ink dark:text-dark-text-primary text-2xl font-semibold">
                        {response.context.recentPatterns.napsLast24h}
                      </p>
                      <p className="text-muted dark:text-dark-text-secondary text-xs">
                        Naps
                      </p>
                    </div>
                    <div className="text-center p-3 sm:p-4 rounded-2xl bg-white/70 dark:bg-dark-elevated/70 border border-line/70 dark:border-dark-border">
                      <div className="size-9 sm:size-10 rounded-xl hv-tile-cry flex items-center justify-center mx-auto mb-2 text-rose-400">
                        <span className="material-symbols-outlined text-lg sm:text-xl">
                          sentiment_neutral
                        </span>
                      </div>
                      <p className="font-display text-ink dark:text-dark-text-primary text-2xl font-semibold">
                        {response.context.recentPatterns.criesLast24h}
                      </p>
                      <p className="text-muted dark:text-dark-text-secondary text-xs">
                        Fussy
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </section>
          )}

        {/* Gentle Suggestion Section */}
        <section className="hv-card p-6 relative overflow-hidden hv-fade-up hv-delay-3">
          <div aria-hidden className="absolute -right-10 -top-10 size-36 rounded-full bg-peach/25 dark:bg-peach/10 blur-2xl" />
          <div className="relative flex items-center gap-2 mb-3">
            <span className="material-symbols-outlined text-peach text-lg">
              lightbulb
            </span>
            <span className="text-xs font-semibold text-muted dark:text-dark-text-secondary uppercase tracking-[0.16em]">
              One thing to try
            </span>
          </div>

          <h3 className="relative font-display text-xl md:text-2xl font-semibold text-ink dark:text-dark-text-primary mb-2">
            {response?.suggestion?.title || "Take a moment for yourself"}
          </h3>

          <p className="relative text-[15px] leading-relaxed text-muted dark:text-dark-text-secondary">
            {response?.suggestion?.description ||
              "When you feel overwhelmed, it's okay to put your baby in a safe place and step away for a few minutes. A short break can help you reset and return with renewed patience."}
          </p>
        </section>

        {/* Final Affirmation */}
        <section className="text-center py-8 px-4">
          <div className="inline-flex items-center justify-center p-4 hv-tile-uncertain rounded-[1.25rem] mb-5">
            <span className="material-symbols-outlined text-sage-ink text-3xl">
              volunteer_activism
            </span>
          </div>
          <h2 className="text-[1.45rem] md:text-[1.7rem] font-semibold text-ink dark:text-dark-text-primary leading-tight max-w-md mx-auto">
            {response?.closing ?? "Nothing here looks concerning. You're doing a great job."}
          </h2>
        </section>

        {/* Medical disclaimer, always visible (the info icon above needs hover) */}
        <ReassuranceDisclaimer message={response?.disclaimer?.message} />
      </main>
    </div>
  );
}

function AuthWrapper({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.push("/auth");
    }
  }, [user, loading, router]);

  if (loading) {
    return (
      <div className="bg-transparent dark:bg-transparent min-h-screen flex items-center justify-center font-inter transition-colors duration-200">
        <div className="text-center">
          <div className="w-16 h-16 rounded-[1.25rem] hv-hero-action flex items-center justify-center mx-auto mb-4">
            <span className="material-symbols-outlined text-3xl animate-pulse relative z-10">
              spa
            </span>
          </div>
          <p className="text-muted dark:text-dark-text-secondary text-base">
            Loading...
          </p>
        </div>
      </div>
    );
  }

  if (!user) return null;

  return <>{children}</>;
}

export default function ReassurancePage() {
  return (
    <AuthWrapper>
      <Suspense
        fallback={
          <div className="bg-transparent dark:bg-transparent min-h-screen flex items-center justify-center font-inter transition-colors duration-200">
            <div className="text-center">
              <div className="w-16 h-16 rounded-[1.25rem] hv-hero-action flex items-center justify-center mx-auto mb-4">
                <span className="material-symbols-outlined text-3xl animate-pulse relative z-10">
                  spa
                </span>
              </div>
              <p className="text-muted dark:text-dark-text-secondary text-base">
                Loading...
              </p>
            </div>
          </div>
        }
      >
        <ReassuranceContent />
      </Suspense>
    </AuthWrapper>
  );
}
