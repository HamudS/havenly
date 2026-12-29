/**
 * React Query configuration for Havenly
 * Provides client-side caching and data synchronization
 */

import { QueryClient } from "@tanstack/react-query";

// Create a client with optimized defaults for a parenting app
export function createQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        // Data is considered fresh for 5 minutes
        staleTime: 5 * 60 * 1000,
        
        // Cache data for 15 minutes
        gcTime: 15 * 60 * 1000,
        
        // Retry failed requests once (faster failure)
        retry: 1,
        
        // Faster retry delay
        retryDelay: (attemptIndex) => Math.min(500 * 2 ** attemptIndex, 5000),
        
        // Don't refetch on window focus - causes flickering
        refetchOnWindowFocus: false,
        
        // Don't refetch on reconnect automatically
        refetchOnReconnect: false,
        
        // Don't refetch on mount if data exists
        refetchOnMount: false,
        
        // Keep previous data while fetching new data
        placeholderData: (previousData: unknown) => previousData,
      },
      mutations: {
        // Don't retry mutations (user can retry manually)
        retry: 0,
        
        // Faster garbage collection
        gcTime: 3000,
      },
    },
  });
}

// Query keys for type-safe cache management
export const queryKeys = {
  // Baby profile
  babyProfile: ["baby", "profile"] as const,
  babyProfiles: ["baby", "profiles"] as const,
  
  // Events
  events: (babyId?: string) => ["events", babyId] as const,
  eventsHistory: (babyId?: string, limit?: number) => ["events", "history", babyId, limit] as const,
  currentState: ["events", "currentState"] as const,
  
  // Reassurance
  reassurance: ["reassurance"] as const,
  reassuranceHistory: (limit?: number) => ["reassurance", "history", limit] as const,
  
  // User
  user: ["user"] as const,
  userPreferences: ["user", "preferences"] as const,
} as const;

// Invalidation helpers
export const invalidateQueries = {
  events: (queryClient: QueryClient, _babyId?: string) => {
    // Invalidate all events-related queries
    queryClient.invalidateQueries({ queryKey: ["events"] });
  },
  
  reassurance: (queryClient: QueryClient) => {
    queryClient.invalidateQueries({ queryKey: queryKeys.reassurance });
  },
  
  babyProfile: (queryClient: QueryClient) => {
    queryClient.invalidateQueries({ queryKey: queryKeys.babyProfile });
    queryClient.invalidateQueries({ queryKey: queryKeys.babyProfiles });
  },
  
  all: (queryClient: QueryClient) => {
    queryClient.invalidateQueries();
  },
};
