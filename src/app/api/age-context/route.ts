import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase-server";
import { DatabaseService } from "@/lib/database";

/**
 * GET /api/age-context
 *
 * Fetches the appropriate age-based reassurance content for the user's baby.
 * This is passive content that requires no user input - it simply uses
 * the baby's birth date to calculate age and return calming, age-appropriate content.
 *
 * The content is static and can be cached safely.
 */
export async function GET() {
  try {
    const supabase = await createSupabaseServerClient();

    // Get the authenticated user
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { error: "Authentication required" },
        { status: 401 },
      );
    }

    // Get user's baby profile
    const babyProfiles = await DatabaseService.getBabyProfilesForUser(user.id);

    if (babyProfiles.length === 0) {
      return NextResponse.json(
        { error: "No baby profile found" },
        { status: 404 },
      );
    }

    // Use the first baby profile (MVP assumes single baby per user)
    const baby = babyProfiles[0];

    // Calculate baby's age in days
    const now = new Date();
    const birthDate = new Date(baby.birthDate);
    const ageInDays = Math.floor(
      (now.getTime() - birthDate.getTime()) / (1000 * 60 * 60 * 24),
    );

    // Ensure non-negative age (handle future birth dates gracefully)
    const normalizedAge = Math.max(0, ageInDays);

    // Fetch the age context that matches the baby's age
    const { data: ageContext, error: contextError } = await supabase
      .from("age_contexts")
      .select("id, title, body")
      .lte("min_days", normalizedAge)
      .gte("max_days", normalizedAge)
      .limit(1)
      .single<{ id: string; title: string; body: string }>();

    if (contextError) {
      // If no matching context found (PGRST116 = no rows), return a gentle fallback
      if (contextError.code === "PGRST116") {
        return NextResponse.json({
          success: true,
          ageContext: {
            id: "fallback",
            title: "Right now",
            body: "Every moment with your baby is unique. There's no single way this journey unfolds. Trust yourself — you know your baby better than anyone.",
          },
          ageInDays: normalizedAge,
          cached: false,
        });
      }

      console.error("Error fetching age context:", contextError);
      return NextResponse.json(
        { error: "Failed to fetch age context" },
        { status: 500 },
      );
    }

    return NextResponse.json({
      success: true,
      ageContext: {
        id: ageContext.id,
        title: ageContext.title,
        body: ageContext.body,
      },
      ageInDays: normalizedAge,
      cached: true, // Content is static, safe to cache
    });
  } catch (error) {
    console.error("Unexpected error in GET /api/age-context:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
