"use server";

import { auth } from "@/auth";
import { revalidatePath } from "next/cache";
import { CareerRecommendationService } from "@/lib/services/careerRecommendation.service";
import { getUserResumes } from "@/lib/services/resume";

/**
 * Server Action to retrieve the top 5 career recommendations for the current authenticated user.
 */
export async function getCareerRecommendationsAction() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return { success: false, error: "Unauthorized. Please log in first." };
    }

    const userId = session.user.id;
    let recommendations =
      await CareerRecommendationService.getRecommendationsByUserId(userId);

    // Auto-generate if user has active resume with completed analysis but no recommendations yet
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
        } catch (genError: any) {
          console.error(
            "[getCareerRecommendationsAction] Auto-generation failed:",
            genError
          );
        }
      }
    }

    const stats = CareerRecommendationService.computeOverviewStats(recommendations);

    return {
      success: true,
      data: recommendations,
      stats,
    };
  } catch (error: any) {
    console.error(
      "[CareerRecommendation Action Error] getCareerRecommendationsAction failed:",
      error
    );
    return {
      success: false,
      error: error.message || "Failed to fetch career recommendations.",
    };
  }
}

/**
 * Server Action to manually trigger / regenerate AI career recommendations for the current user.
 */
export async function generateCareerRecommendationsAction(resumeId?: string) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return { success: false, error: "Unauthorized. Please log in first." };
    }

    const userId = session.user.id;
    const recommendations =
      await CareerRecommendationService.generateRecommendations(
        userId,
        resumeId
      );

    revalidatePath("/dashboard");
    revalidatePath("/career-recommendations");
    revalidatePath("/dashboard/career-recommendations");
    revalidatePath("/dashboard/resume");

    const stats = CareerRecommendationService.computeOverviewStats(recommendations);

    return {
      success: true,
      data: recommendations,
      stats,
      message: "Top 5 AI Career Recommendations generated successfully!",
    };
  } catch (error: any) {
    console.error(
      "[CareerRecommendation Action Error] generateCareerRecommendationsAction failed:",
      error
    );
    return {
      success: false,
      error:
        error.message || "Failed to generate AI career recommendations.",
    };
  }
}
