import { NextRequest, NextResponse } from "next/server";
import { createSupabaseServerActionClient } from "@/lib/supabase-server";

/**
 * GET /api/moments/history
 * Fetches moment history for a baby
 */
export async function GET(request: NextRequest) {
  try {
    const supabase = await createSupabaseServerActionClient();

    // Check authentication
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    // Get query parameters
    const searchParams = request.nextUrl.searchParams;
    const babyId = searchParams.get("babyId");
    const limit = parseInt(searchParams.get("limit") || "10", 10);

    if (!babyId) {
      return NextResponse.json(
        { error: "Baby ID is required" },
        { status: 400 }
      );
    }

    // Verify user has access to this baby
    const { data: access, error: accessError } = await supabase
      .from("baby_access")
      .select("id")
      .eq("baby_id", babyId)
      .eq("user_id", user.id)
      .single();

    if (accessError || !access) {
      return NextResponse.json(
        { error: "You don't have access to this baby profile" },
        { status: 403 }
      );
    }

    // Fetch moments
    const { data: moments, error: momentsError } = await supabase
      .from("moments")
      .select("*")
      .eq("baby_id", babyId)
      .order("timestamp", { ascending: false })
      .limit(limit);

    if (momentsError) {
      console.error("Error fetching moments:", momentsError);
      return NextResponse.json(
        { error: "Failed to fetch moments" },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      moments: moments || [],
    });
  } catch (error) {
    console.error("Unexpected error in GET /api/moments/history:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
