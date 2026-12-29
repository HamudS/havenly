import { useQuery } from "@tanstack/react-query";
import type { BabyProfile } from "@/types";

interface BabyProfileResponse {
  baby: BabyProfile;
  hasProfile: boolean;
}

/**
 * Hook to fetch the current user's baby profile
 */
export function useBabyProfile() {
  return useQuery<BabyProfileResponse | null>({
    queryKey: ["babyProfile"],
    queryFn: async () => {
      const response = await fetch("/api/baby/profile");

      if (response.status === 404) {
        // No baby profile found
        return null;
      }

      if (!response.ok) {
        throw new Error("Failed to fetch baby profile");
      }

      const data = await response.json();
      // The API returns a database row (snake_case); the screens read birthDate.
      return {
        ...data,
        baby: { ...data.baby, birthDate: data.baby.birthDate ?? data.baby.birth_date },
      };
    },
    retry: false,
  });
}
