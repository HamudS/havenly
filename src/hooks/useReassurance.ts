"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { queryKeys, invalidateQueries } from "@/lib/query-client";

interface ReassuranceResponse {
  success: boolean;
  reassurance: string;
  explanation?: string;
  suggestion?: {
    title: string;
    description: string;
  };
  cached?: boolean;
  disclaimer?: {
    title: string;
    message: string;
  };
  context?: {
    babyAgeWeeks: number;
    feedingType: string;
    feedsToday: number;
    napsToday: number;
    criesLogged: number;
  };
}

// Fetch current/cached reassurance
export function useReassurance(enabled: boolean = true) {
  return useQuery({
    queryKey: queryKeys.reassurance,
    queryFn: async (): Promise<ReassuranceResponse> => {
      const response = await fetch("/api/reassurance/generate");
      if (!response.ok) {
        throw new Error("Failed to fetch reassurance");
      }
      return response.json();
    },
    enabled,
    // Reassurance is valid for 1 hour
    staleTime: 60 * 60 * 1000,
    // Keep in cache for 2 hours
    gcTime: 2 * 60 * 60 * 1000,
  });
}

// Generate new reassurance
export function useGenerateReassurance() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (): Promise<ReassuranceResponse> => {
      const response = await fetch("/api/reassurance/generate?generate=true");
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to generate reassurance");
      }
      return response.json();
    },
    onSuccess: (data) => {
      // Update the cache with new reassurance
      queryClient.setQueryData(queryKeys.reassurance, data);
    },
    onError: () => {
      // Invalidate to trigger refetch
      invalidateQueries.reassurance(queryClient);
    },
  });
}

// Fetch reassurance history
export function useReassuranceHistory(limit: number = 10) {
  return useQuery({
    queryKey: queryKeys.reassuranceHistory(limit),
    queryFn: async () => {
      const response = await fetch(`/api/reassurance/history?limit=${limit}`);
      if (!response.ok) {
        throw new Error("Failed to fetch reassurance history");
      }
      return response.json();
    },
    // History doesn't change often
    staleTime: 10 * 60 * 1000,
  });
}
