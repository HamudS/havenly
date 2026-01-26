import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { MomentCategory, MomentLog } from "@/types";

interface CreateMomentInput {
  babyId: string;
  category: MomentCategory;
  presetId?: string;
  textSnapshot: string;
}

interface CreateMomentResponse {
  success: boolean;
  moment: MomentLog;
  message: string;
}

/**
 * Hook to create a new moment
 */
export function useCreateMoment() {
  const queryClient = useQueryClient();

  return useMutation<CreateMomentResponse, Error, CreateMomentInput>({
    mutationFn: async (input) => {
      const response = await fetch("/api/moments/create", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(input),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to create moment");
      }

      return response.json();
    },
    onSuccess: () => {
      // Invalidate moments queries to refetch
      queryClient.invalidateQueries({ queryKey: ["moments"] });
    },
  });
}

/**
 * Hook to fetch recent moments
 */
export function useRecentMoments(babyId: string | null, limit = 5) {
  return useQuery<MomentLog[]>({
    queryKey: ["moments", "recent", babyId, limit],
    queryFn: async () => {
      if (!babyId) return [];

      const response = await fetch(`/api/moments/history?babyId=${babyId}&limit=${limit}`);

      if (!response.ok) {
        throw new Error("Failed to fetch moments");
      }

      const data = await response.json();
      return data.moments || [];
    },
    enabled: !!babyId,
  });
}
