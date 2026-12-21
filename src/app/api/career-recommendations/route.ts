import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { CareerRecommendationService } from "@/lib/services/careerRecommendation.service";
import { getUserResumes } from "@/lib/services/resume";

export async function GET(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, error: "Unauthorized. Please log in first." },
        { status: 401 }
      );
    }

    const userId = session.user.id;
    let recommendations =
      await CareerRecommendationService.getRecommendationsByUserId(userId);

    // Auto-generate if not available but resume analysis is ready
    if (recommendations.length === 0) {
      const resumes = await getUserResumes(userId);
      const activeResume =
        resumes.find((r) => r.status === "ACTIVE") || resumes[0];

      if (
        activeResume &&
        activeResume.analysis?.analysisStatus === "COMPLETED"
      ) {
        try {
          recommendations =
            await CareerRecommendationService.generateRecommendations(
              userId,
              activeResume.id
            );
        } catch (genErr) {
          console.error("[API GET /career-recommendations] Auto-gen error:", genErr);
        }
      }
    }

    const stats =
      CareerRecommendationService.computeOverviewStats(recommendations);

    return NextResponse.json({
      success: true,
      data: recommendations,
      stats,
    });
  } catch (error: any) {
    console.error("[API GET /career-recommendations Error]:", error);
    return NextResponse.json(
      {
        success: false,
        error: error.message || "Failed to retrieve career recommendations.",
      },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, error: "Unauthorized. Please log in first." },
        { status: 401 }
      );
    }

    const userId = session.user.id;
    let resumeId: string | undefined = undefined;

    try {
      const body = await req.json();
      resumeId = body.resumeId;
    } catch {
      // Empty body is allowed, will use active resume
    }

    const recommendations =
      await CareerRecommendationService.generateRecommendations(
        userId,
        resumeId
      );
    const stats =
      CareerRecommendationService.computeOverviewStats(recommendations);

    return NextResponse.json({
      success: true,
      data: recommendations,
      stats,
      message: "Career recommendations generated successfully.",
    });
  } catch (error: any) {
    console.error("[API POST /career-recommendations Error]:", error);
    return NextResponse.json(
      {
        success: false,
        error: error.message || "Failed to generate career recommendations.",
      },
      { status: 500 }
    );
  }
}
