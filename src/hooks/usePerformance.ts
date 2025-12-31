"use client";

import { useEffect, useCallback } from "react";

interface WebVitalsMetric {
  name: string;
  value: number;
  rating: "good" | "needs-improvement" | "poor";
  delta: number;
  id: string;
}

/**
 * Hook for monitoring Core Web Vitals and performance metrics
 */
export function usePerformance() {
  // Report metric to analytics/monitoring
  const reportMetric = useCallback((metric: WebVitalsMetric) => {
    // Log to console in development
    if (process.env.NODE_ENV === "development") {
      console.log(`[Performance] ${metric.name}:`, {
        value: metric.value,
        rating: metric.rating,
      });
    }

    // Send to analytics endpoint
    if (process.env.NEXT_PUBLIC_ANALYTICS_ENABLED === "true") {
      fetch("/api/analytics/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          event: "web_vital",
          timestamp: Date.now(),
          sessionId: getSessionId(),
          metadata: {
            name: metric.name,
            value: metric.value,
            rating: metric.rating,
            delta: metric.delta,
          },
        }),
      }).catch(() => {
        // Silently fail - don't block user experience
      });
    }
  }, []);

  useEffect(() => {
    // Only run in browser
    if (typeof window === "undefined") return;

    // Dynamically import web-vitals to avoid SSR issues
    import("web-vitals").then(({ onCLS, onFCP, onLCP, onTTFB, onINP }) => {
      // Cumulative Layout Shift
      onCLS((metric) => {
        reportMetric({
          name: "CLS",
          value: metric.value,
          rating: metric.rating,
          delta: metric.delta,
          id: metric.id,
        });
      });

      // First Contentful Paint
      onFCP((metric) => {
        reportMetric({
          name: "FCP",
          value: metric.value,
          rating: metric.rating,
          delta: metric.delta,
          id: metric.id,
        });
      });

      // Largest Contentful Paint
      onLCP((metric) => {
        reportMetric({
          name: "LCP",
          value: metric.value,
          rating: metric.rating,
          delta: metric.delta,
          id: metric.id,
        });
      });

      // Time to First Byte
      onTTFB((metric) => {
        reportMetric({
          name: "TTFB",
          value: metric.value,
          rating: metric.rating,
          delta: metric.delta,
          id: metric.id,
        });
      });

      // Interaction to Next Paint
      onINP((metric) => {
        reportMetric({
          name: "INP",
          value: metric.value,
          rating: metric.rating,
          delta: metric.delta,
          id: metric.id,
        });
      });
    }).catch(() => {
      // web-vitals not available
    });
  }, [reportMetric]);
}

// Get or create session ID
function getSessionId(): string {
  if (typeof window === "undefined") return "server";
  
  let sessionId = sessionStorage.getItem("havenly-session-id");
  if (!sessionId) {
    sessionId = crypto.randomUUID();
    sessionStorage.setItem("havenly-session-id", sessionId);
  }
  return sessionId;
}
