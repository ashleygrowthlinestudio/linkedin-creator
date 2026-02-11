import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { userId, moduleId, data } = body;

    if (!userId || !moduleId) {
      return NextResponse.json(
        { error: "Missing userId or moduleId" },
        { status: 400 }
      );
    }

    // Get current profile
    const { data: profile, error: fetchError } = await supabase
      .from("user_profiles")
      .select("completed_modules, positioning_statement")
      .eq("user_id", userId)
      .single();

    if (fetchError) {
      return NextResponse.json(
        { error: "Failed to fetch user profile" },
        { status: 500 }
      );
    }

    const completedModules = profile?.completed_modules || [];

    // Don't add duplicates
    if (!completedModules.includes(moduleId)) {
      completedModules.push(moduleId);
    }

    // Update profile
    const updateData: Record<string, unknown> = {
      completed_modules: completedModules,
      updated_at: new Date().toISOString(),
    };

    // If Module 1, save positioning statement
    if (moduleId === 1 && data?.positioning_statement) {
      updateData.positioning_statement = data.positioning_statement;
    }

    const { error: updateError } = await supabase
      .from("user_profiles")
      .update(updateData)
      .eq("user_id", userId);

    if (updateError) {
      return NextResponse.json(
        { error: "Failed to update profile" },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      completed_modules: completedModules,
    });
  } catch (error) {
    console.error("Module completion error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
