import { NextRequest, NextResponse } from "next/server";
import { analyzeProfile } from "@/lib/anthropic";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { profileImage, answers } = body;

    if (!profileImage || !answers) {
      return NextResponse.json(
        { error: "Missing required fields: profileImage and answers" },
        { status: 400 }
      );
    }

    const { whatYouDo, knownFor, audience, uniquePerspective } = answers;
    if (!whatYouDo || !knownFor || !audience || !uniquePerspective) {
      return NextResponse.json(
        { error: "All four questions must be answered" },
        { status: 400 }
      );
    }

    const result = await analyzeProfile(profileImage, answers);

    return NextResponse.json(result);
  } catch (error) {
    console.error("Analysis error:", error);
    return NextResponse.json(
      { error: "Failed to analyze profile. Please try again." },
      { status: 500 }
    );
  }
}
