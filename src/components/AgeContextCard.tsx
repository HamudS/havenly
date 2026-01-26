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
      className="rounded-[2rem] p-6 bg-[#a8c2b5]/8 dark:bg-[#a8c2b5]/10 border border-[#a8c2b5]/15 dark:border-[#a8c2b5]/20"
      role="complementary"
      aria-label="Age-appropriate reassurance"
    >
      {/* Title - always short and calming */}
      <h3 className="text-sm font-semibold uppercase tracking-widest text-[#a8c2b5] dark:text-[#a8c2b5] mb-3">
        {ageContext.title}
      </h3>

      {/* Body - reassuring paragraph */}
      <p className="text-base leading-relaxed text-[#4A4A4A] dark:text-dark-text-primary">
        {ageContext.body}
      </p>

      {/* Subtle footer microcopy */}
      <p className="text-xs text-[#757575]/60 dark:text-dark-text-secondary/60 mt-4 italic">
        This gently updates as your baby grows.
      </p>
    </div>
  );
}
