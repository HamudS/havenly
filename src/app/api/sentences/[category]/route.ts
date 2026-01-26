import { NextRequest, NextResponse } from "next/server";
import { createSupabaseServerActionClient } from "@/lib/supabase-server";
import { MomentCategorySchema } from "@/types";

/**
 * GET /api/sentences/[category]
 * Fetches preset sentences for a specific moment category
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ category: string }> },
) {
  try {
    // Await params (required in Next.js 15+)
    const { category: categoryParam } = await params;

    // Validate category parameter
    const categoryResult = MomentCategorySchema.safeParse(categoryParam);

    if (!categoryResult.success) {
      return NextResponse.json(
        {
          error: "Invalid category",
          details: categoryResult.error.issues,
        },
        { status: 400 },
      );
    }

    const category = categoryResult.data;

    // Create Supabase client
    const supabase = await createSupabaseServerActionClient();

    // Fetch preset sentences for the category
    const { data: sentences, error } = await supabase
      .from("preset_sentences")
      .select("*")
      .eq("category", category)
      .order("display_order", { ascending: true });

    if (error) {
      console.error("Error fetching preset sentences:", error);
      return NextResponse.json(
        { error: "Failed to fetch sentences" },
        { status: 500 },
      );
    }

    return NextResponse.json({
      success: true,
      sentences: sentences || [],
      category,
    });
  } catch (error) {
    console.error("Unexpected error in GET /api/sentences/[category]:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
