import { NextRequest, NextResponse } from "next/server";
import { createSupabaseServerActionClient } from "@/lib/supabase-server";

/**
 * GET /api/moments/[momentId]
 * Fetches a single moment by ID for the authenticated user
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ momentId: string }> },
) {
  try {
    const { momentId } = await params;

    if (!momentId) {
      return NextResponse.json(
        { error: "Moment ID is required" },
        { status: 400 },
      );
    }

    const supabase = await createSupabaseServerActionClient();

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

    // Fetch the moment - RLS will ensure the user has access
    const { data: moment, error } = await supabase
      .from("moments")
      .select("*")
      .eq("id", momentId)
      .single();

    if (error) {
      console.error("Error fetching moment:", error);

      if (error.code === "PGRST116") {
        return NextResponse.json(
          { error: "Moment not found" },
          { status: 404 },
        );
      }

      return NextResponse.json(
        { error: "Failed to fetch moment" },
        { status: 500 },
      );
    }

    return NextResponse.json({
      success: true,
      moment,
    });
  } catch (error) {
    console.error("Unexpected error in GET /api/moments/[momentId]:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
