"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/lib/query-client";
import type { EventLog, NapState } from "@/types";

interface CurrentStateResponse {
  napState: NapState;
  baby?: {
    id: string;
    name: string;
  };
}

interface EventsHistoryResponse {
  events: EventLog[];
}

// Fetch current state (nap status, etc.)
export function useCurrentState() {
  return useQuery({
    queryKey: queryKeys.currentState,
    queryFn: async (): Promise<CurrentStateResponse> => {
      const response = await fetch("/api/events/current-state");
      if (!response.ok) {
        throw new Error("Failed to fetch current state");
      }
      return response.json();
    },
    // Don't refetch automatically - only when we invalidate
    refetchInterval: false,
    refetchOnWindowFocus: false,
    // Keep data stable
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

// Fetch events history
export function useEventsHistory(limit: number = 20) {
  return useQuery({
    queryKey: queryKeys.eventsHistory(undefined, limit),
    queryFn: async (): Promise<EventLog[]> => {
      const response = await fetch(`/api/events/history?limit=${limit}`);
      if (!response.ok) {
        throw new Error("Failed to fetch events history");
      }
      const data: EventsHistoryResponse = await response.json();
      return data.events.map((event) => ({
        ...event,
        timestamp: new Date(event.timestamp),
      }));
    },
    // Don't refetch automatically - only when we invalidate
    refetchOnWindowFocus: false,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

// Log a new event
export function useLogEvent() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (eventType: "feed" | "nap_start" | "nap_end" | "cry") => {
      const endpoint = `/api/events/${eventType.replace("_", "-")}`;
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      });

      const data = await response.json();
      
      if (!response.ok) {
        // For 400 errors (validation), return error info without throwing
        if (response.status === 400) {
          return { success: false, error: data.error, canOverride: data.canOverride };
        }
        throw new Error(data.error || "Failed to log event");
      }

      return { success: true, eventType, ...data };
    },
    // After mutation completes, refetch the data and wait for it
    onSuccess: async (data) => {
      if (data?.success) {
        // Invalidate all event-related queries
        await queryClient.invalidateQueries({ queryKey: ["events"] });
        // Force immediate refetch and wait for completion
        await Promise.all([
          queryClient.refetchQueries({ queryKey: queryKeys.currentState }),
          queryClient.refetchQueries({ queryKey: ["events", "history"] }),
        ]);
      }
    },
    onError: async () => {
      // Also refetch on error to ensure UI is in sync
      await queryClient.invalidateQueries({ queryKey: ["events"] });
      await queryClient.refetchQueries({ queryKey: queryKeys.currentState });
    },
  });
}
