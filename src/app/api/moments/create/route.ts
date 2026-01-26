import { NextRequest, NextResponse } from "next/server";
import { createSupabaseServerActionClient } from "@/lib/supabase-server";
import { MomentLogInputSchema } from "@/types";
import { z } from "zod";

/**
 * POST /api/moments/create
 * Creates a new moment log entry
 */
export async function POST(request: NextRequest) {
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

    // Parse request body
    const body = await request.json();

    // Validate input
    const validationResult = MomentLogInputSchema.safeParse({
      ...body,
      userId: user.id,
    });

    if (!validationResult.success) {
      return NextResponse.json(
        {
          error: "Invalid input",
          details: validationResult.error.issues,
        },
        { status: 400 }
      );
    }

    const { babyId, category, presetId, textSnapshot, timestamp } = validationResult.data;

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

    // Create moment
    const { data: moment, error: momentError } = await supabase
      .from("moments")
      .insert({
        baby_id: babyId,
        user_id: user.id,
        category,
        preset_id: presetId || null,
        text_snapshot: textSnapshot,
        timestamp: timestamp ? timestamp.toISOString() : new Date().toISOString(),
      } as any)
      .select()
      .single();

    if (momentError) {
      console.error("Error creating moment:", momentError);
      return NextResponse.json(
        { error: "Failed to create moment" },
        { status: 500 }
      );
    }

    // TODO: Trigger AI reassurance generation (will be implemented in task 9)
    // For now, just return success

    return NextResponse.json({
      success: true,
      moment,
      message: "Moment captured successfully",
    });
  } catch (error) {
    console.error("Unexpected error in POST /api/moments/create:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
