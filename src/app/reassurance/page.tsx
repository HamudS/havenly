"use client";

import { useState, useEffect, useCallback, Suspense, useRef } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { Navbar } from "@/components/Navbar";

interface ReassuranceResponse {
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
  const shouldGenerate = searchParams.get("generate") === "true";

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [response, setResponse] = useState<ReassuranceResponse | null>(null);
  const [expandedSections, setExpandedSections] = useState<ExpandedSections>({
    explanation: true,
    context: false,
  });
  const hasFetchedRef = useRef(false);

  const fetchReassurance = useCallback(async (generate: boolean = false) => {
    setLoading(true);
    setError(null);

    try {
      const res = await fetch(`/api/reassurance/generate?generate=${generate}`, {
        method: "GET",
        headers: { "Content-Type": "application/json" },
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
  }, []);

  useEffect(() => {
    // Only fetch once on mount
    if (hasFetchedRef.current) return;
    hasFetchedRef.current = true;
    
    fetchReassurance(shouldGenerate);
    
    // Clear the generate param from URL after initial load to prevent regeneration on reload
    if (shouldGenerate && typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      url.searchParams.delete('generate');
      window.history.replaceState({}, '', url.pathname);
    }
  }, [fetchReassurance, shouldGenerate]);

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
    let cleanText = text.replace(/\n\n\*[^*]+\*$/, '').trim();
    cleanText = cleanText.replace(/\*Please remember[^*]+\*/gi, '').trim();
    // Remove any markdown bold markers
    cleanText = cleanText.replace(/\*\*/g, '').replace(/\*/g, '');
    
    // Split into sentences
    const sentences = cleanText.split(/(?<=[.!?])\s+/);
    
    if (sentences.length <= 1) {
      return { opening: cleanText, rest: "" };
    }
    
    // First sentence as opening (bold), rest as normal text
    const opening = sentences[0];
    const rest = sentences.slice(1).join(' ');
    
    return { opening, rest };
  };

  if (loading) {
    return (
      <div className="bg-[#FAF9F7] dark:bg-dark-bg min-h-screen flex items-center justify-center font-inter transition-colors duration-200">
        <div className="text-center">
          <div className="w-16 h-16 rounded-full bg-[#a8c2b5]/20 flex items-center justify-center mx-auto mb-4">
            <span className="material-symbols-outlined text-[#a8c2b5] text-3xl animate-pulse">
              favorite
            </span>
          </div>
          <p className="text-[#757575] dark:text-dark-text-secondary text-base">Finding your calm...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-[#FAF9F7] dark:bg-dark-bg min-h-screen flex flex-col items-center justify-center font-inter px-6 transition-colors duration-200">
        <div className="w-full max-w-[480px] text-center">
          <div className="w-16 h-16 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center mx-auto mb-4">
            <span className="material-symbols-outlined text-red-500 dark:text-red-400 text-3xl">
              error
            </span>
          </div>
          <h2 className="text-[#4A4A4A] dark:text-dark-text-primary text-xl font-semibold mb-2">
            Something went wrong
          </h2>
          <p className="text-[#757575] dark:text-dark-text-secondary text-base mb-6">{error}</p>
          <button
            onClick={() => fetchReassurance(true)}
            className="px-6 py-3 rounded-xl bg-[#a8c2b5] text-white font-medium hover:bg-[#97b3a4] transition-colors"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  const { opening, rest } = parseReassurance(response?.reassurance || "");

  return (
    <div className="bg-[#FAF9F7] dark:bg-dark-bg min-h-screen flex flex-col font-inter transition-colors duration-200">
      <Navbar />

      {/* Main Content */}
      <main className="flex-1 w-full max-w-[960px] mx-auto px-6 py-6 flex flex-col gap-6">
        
        {/* Main Reassurance Hero Section */}
        <section className="bg-white dark:bg-dark-card rounded-xl shadow-[0_4px_20px_-2px_rgba(168,194,181,0.12)] dark:shadow-dark-card p-6 md:p-8 relative">
          {/* Disclaimer Tooltip */}
          {response?.disclaimer && (
            <div className="absolute top-4 right-4 group">
              <button className="size-8 rounded-full bg-[#f8fcfc] dark:bg-dark-elevated border border-[#e0e7f1] dark:border-dark-border flex items-center justify-center text-[#a8c2b5] hover:bg-[#a8c2b5]/10 transition-colors">
                <span className="material-symbols-outlined text-lg">info</span>
              </button>
              <div className="absolute right-0 top-10 w-64 p-3 bg-white dark:bg-dark-elevated rounded-lg shadow-lg border border-[#e8e5e1] dark:border-dark-border opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-20">
                <p className="text-[#757575] dark:text-dark-text-secondary text-xs leading-relaxed">
                  {response.disclaimer.message}
                </p>
              </div>
            </div>
          )}
          
          <div className="flex items-center gap-2 mb-4">
            <span className="material-symbols-outlined text-[#a8c2b5] text-xl animate-pulse">
              favorite
            </span>
            <span className="text-[#a8c2b5] text-sm font-semibold tracking-wide uppercase">
              All is well
            </span>
          </div>
          
          <h1 className="text-[22px] md:text-[26px] font-bold leading-tight text-[#4A4A4A] dark:text-dark-text-primary mb-4 pr-10">
            {opening || "You're doing a wonderful job."}
          </h1>
          
          {rest && (
            <p className="text-[#757575] dark:text-dark-text-secondary text-[16px] md:text-[17px] leading-relaxed font-normal">
              {rest}
            </p>
          )}
        </section>

        {/* Expandable Explanation Section */}
        <section className="bg-white dark:bg-dark-card rounded-xl shadow-[0_4px_20px_-2px_rgba(168,194,181,0.08)] dark:shadow-dark-card overflow-hidden">
          <button
            onClick={() => toggleSection("explanation")}
            className="w-full flex items-center justify-between px-6 py-5 hover:bg-[#FAF9F7] dark:hover:bg-dark-elevated transition-colors"
          >
            <div className="flex items-center gap-4">
              <span className="material-symbols-outlined text-[#a8c2b5] text-2xl">
                help_outline
              </span>
              <span className="text-lg font-semibold text-[#4A4A4A] dark:text-dark-text-primary">
                Why is this happening?
              </span>
            </div>
            <span
              className={`material-symbols-outlined text-[#757575] dark:text-dark-text-secondary text-2xl transition-transform ${
                expandedSections.explanation ? "rotate-180" : ""
              }`}
            >
              expand_more
            </span>
          </button>
          
          {expandedSections.explanation && (
            <div className="px-6 pb-6">
              <div className="h-px w-full bg-[#e8e5e1] dark:bg-dark-border mb-5"></div>
              <p className="text-[15px] md:text-[16px] leading-7 text-[#4A4A4A] dark:text-dark-text-primary">
                {response?.explanation || 
                  "Every baby develops at their own pace. What you're experiencing is a natural part of your baby's growth journey. These moments, while sometimes challenging, are signs that your little one is learning and adapting to the world around them."}
              </p>
            </div>
          )}
        </section>

        {/* Your Day So Far Section */}
        {response?.context?.recentPatterns && (
          (response.context.recentPatterns.feedsLast24h > 0 || 
           response.context.recentPatterns.napsLast24h > 0 || 
           response.context.recentPatterns.criesLast24h > 0) && (
            <section className="bg-white dark:bg-dark-card rounded-xl shadow-[0_4px_20px_-2px_rgba(168,194,181,0.08)] dark:shadow-dark-card overflow-hidden">
              <button
                onClick={() => toggleSection("context")}
                className="w-full px-6 py-5 flex items-center justify-between hover:bg-[#FAF9F7] dark:hover:bg-dark-elevated transition-colors"
              >
                <div className="flex items-center gap-4">
                  <span className="material-symbols-outlined text-[#a8c2b5] text-2xl">
                    insights
                  </span>
                  <span className="text-lg font-semibold text-[#4A4A4A] dark:text-dark-text-primary">
                    Your Day So Far
                  </span>
                </div>
                <span
                  className={`material-symbols-outlined text-[#757575] dark:text-dark-text-secondary text-2xl transition-transform ${
                    expandedSections.context ? "rotate-180" : ""
                  }`}
                >
                  expand_more
                </span>
              </button>

              {expandedSections.context && (
                <div className="px-4 sm:px-6 pb-6">
                  <div className="h-px w-full bg-[#e8e5e1] dark:bg-dark-border mb-5"></div>
                  <div className="grid grid-cols-3 gap-2 sm:gap-4">
                    <div className="text-center p-2 sm:p-4 rounded-lg bg-[#FAF9F7] dark:bg-dark-elevated">
                      <div className="size-8 sm:size-10 rounded-full bg-[#a8c2b5]/20 flex items-center justify-center mx-auto mb-2 text-[#a8c2b5]">
                        <span className="material-symbols-outlined text-lg sm:text-xl">local_drink</span>
                      </div>
                      <p className="text-[#4A4A4A] dark:text-dark-text-primary text-lg sm:text-xl font-bold">
                        {response.context.recentPatterns.feedsLast24h}
                      </p>
                      <p className="text-[#757575] dark:text-dark-text-secondary text-[10px] sm:text-xs">Feeds</p>
                    </div>
                    <div className="text-center p-2 sm:p-4 rounded-lg bg-[#FAF9F7] dark:bg-dark-elevated">
                      <div className="size-8 sm:size-10 rounded-full bg-[#a8c2b5]/20 flex items-center justify-center mx-auto mb-2 text-[#a8c2b5]">
                        <span className="material-symbols-outlined text-lg sm:text-xl">bedtime</span>
                      </div>
                      <p className="text-[#4A4A4A] dark:text-dark-text-primary text-lg sm:text-xl font-bold">
                        {response.context.recentPatterns.napsLast24h}
                      </p>
                      <p className="text-[#757575] dark:text-dark-text-secondary text-[10px] sm:text-xs">Naps</p>
                    </div>
                    <div className="text-center p-2 sm:p-4 rounded-lg bg-[#FAF9F7] dark:bg-dark-elevated">
                      <div className="size-8 sm:size-10 rounded-full bg-[#a8c2b5]/20 flex items-center justify-center mx-auto mb-2 text-[#a8c2b5]">
                        <span className="material-symbols-outlined text-lg sm:text-xl">sentiment_neutral</span>
                      </div>
                      <p className="text-[#4A4A4A] dark:text-dark-text-primary text-lg sm:text-xl font-bold">
                        {response.context.recentPatterns.criesLast24h}
                      </p>
                      <p className="text-[#757575] dark:text-dark-text-secondary text-[10px] sm:text-xs">Fussy</p>
                    </div>
                  </div>
                </div>
              )}
            </section>
          )
        )}

        {/* Gentle Suggestion Section */}
        <section className="bg-white dark:bg-dark-card rounded-xl shadow-[0_4px_20px_-2px_rgba(168,194,181,0.08)] dark:shadow-dark-card p-6">
          <div className="flex items-center gap-2 mb-3">
            <span className="material-symbols-outlined text-[#a8c2b5] text-lg">
              lightbulb
            </span>
            <span className="text-sm font-bold text-[#757575] dark:text-dark-text-secondary uppercase tracking-wider">
              One thing to try
            </span>
          </div>
          
          <h3 className="text-lg md:text-xl font-bold text-[#4A4A4A] dark:text-dark-text-primary mb-2">
            {response?.suggestion?.title || "Take a moment for yourself"}
          </h3>
          
          <p className="text-[15px] leading-relaxed text-[#757575] dark:text-dark-text-secondary">
            {response?.suggestion?.description || 
              "When you feel overwhelmed, it's okay to put your baby in a safe place and step away for a few minutes. A short break can help you reset and return with renewed patience."}
          </p>
        </section>

        {/* Final Affirmation */}
        <section className="text-center py-8 px-4">
          <div className="inline-flex items-center justify-center p-4 bg-[#a8c2b5]/15 dark:bg-[#a8c2b5]/25 rounded-full mb-5">
            <span className="material-symbols-outlined text-[#a8c2b5] text-3xl">
              volunteer_activism
            </span>
          </div>
          <h2 className="text-[18px] md:text-[22px] font-bold text-[#4A4A4A] dark:text-dark-text-primary leading-tight max-w-md mx-auto">
            Nothing here looks concerning.<br />You're doing a great job.
          </h2>
        </section>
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
      <div className="bg-[#FAF9F7] dark:bg-dark-bg min-h-screen flex items-center justify-center font-inter transition-colors duration-200">
        <div className="text-center">
          <div className="w-16 h-16 rounded-full bg-[#a8c2b5]/20 flex items-center justify-center mx-auto mb-4">
            <span className="material-symbols-outlined text-[#a8c2b5] text-3xl animate-pulse">
              spa
            </span>
          </div>
          <p className="text-[#757575] dark:text-dark-text-secondary text-base">Loading...</p>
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
          <div className="bg-[#FAF9F7] dark:bg-dark-bg min-h-screen flex items-center justify-center font-inter transition-colors duration-200">
            <div className="text-center">
              <div className="w-16 h-16 rounded-full bg-[#a8c2b5]/20 flex items-center justify-center mx-auto mb-4">
                <span className="material-symbols-outlined text-[#a8c2b5] text-3xl animate-pulse">
                  spa
                </span>
              </div>
              <p className="text-[#757575] dark:text-dark-text-secondary text-base">Loading...</p>
            </div>
          </div>
        }
      >
        <ReassuranceContent />
      </Suspense>
    </AuthWrapper>
  );
}
