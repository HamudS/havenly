"use client";

import { useEffect, useState } from "react";

interface AgeContext {
  id: string;
  title: string;
  body: string;
}

interface AgeContextResponse {
  success: boolean;
  ageContext: AgeContext;
  ageInDays: number;
  cached: boolean;
}

/**
 * AgeContextCard - Passive, zero-input, age-based reassurance component
 *
 * This component displays calming, age-appropriate content based solely on
 * the baby's birth date. It requires NO user interaction and is designed
 * to feel reassuring and orienting, never instructional or evaluative.
 *
 * Placement: Below the primary CTAs on the dashboard
 * Content: Probabilistic language that normalizes variability
 */
export function AgeContextCard() {
  const [ageContext, setAgeContext] = useState<AgeContext | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchAgeContext = async () => {
      try {
        setIsLoading(true);
        setError(null);

        const response = await fetch("/api/age-context");

        if (!response.ok) {
          // Silently fail - this is passive content, not critical
          setIsLoading(false);
          return;
        }

        const data: AgeContextResponse = await response.json();

        if (data.success && data.ageContext) {
          setAgeContext(data.ageContext);
        }
      } catch (err) {
        // Silently fail - this component should never block or alarm
        console.error("Failed to fetch age context:", err);
        setError("Failed to load");
      } finally {
        setIsLoading(false);
      }
    };

    fetchAgeContext();
  }, []);

  // Don't render anything while loading or if there's an error
  // This component should be invisible when unavailable, never show errors
  if (isLoading || error || !ageContext) {
    return null;
  }

  return (
    <div
      className="hv-card relative overflow-hidden p-6"
      role="complementary"
      aria-label="Age-appropriate reassurance"
    >
      <div
        aria-hidden
        className="absolute -top-16 -right-16 size-44 rounded-full bg-lavender/25 dark:bg-lavender/15 blur-2xl"
      />
      {/* Title - always short and calming */}
      <div className="relative flex items-center gap-2 mb-3">
        <span className="material-symbols-outlined text-lg text-lavender">wb_twilight</span>
        <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-muted dark:text-dark-text-secondary">
          {ageContext.title}
        </h3>
      </div>

      {/* Body - reassuring paragraph */}
      <p className="relative font-display text-[1.2rem] leading-snug text-ink dark:text-dark-text-primary">
        {ageContext.body}
      </p>

      {/* Subtle footer microcopy */}
      <p className="relative text-xs text-muted dark:text-dark-text-secondary mt-4">
        This gently updates as your baby grows.
      </p>
    </div>
  );
}
