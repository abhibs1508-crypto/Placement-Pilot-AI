"use server";

import { auth } from "@/auth";
import { revalidatePath } from "next/cache";
import {
  generateProjectRecommendations,
  submitProjectReview,
  analyzeGithubProfile
} from "@/lib/services/projectMentor";

export async function generateRecommendationsAction(resumeId: string) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return { success: false, error: "Unauthorized. Please log in first." };
    }

    if (!resumeId) {
      return { success: false, error: "Please select an active resume version first." };
    }

    const recommendations = await generateProjectRecommendations(
      session.user.id,
      resumeId
    );
    if (recommendations && "success" in recommendations && (recommendations as any).success === false) {
      return recommendations;
    }

    revalidatePath("/dashboard/projects/recommendations");
    return { success: true, recommendations };
  } catch (error: any) {
    console.error("[Project Mentor Action Error] Generation failed:", error);
    return {
      success: false,
      error: error.message || "Failed to generate project suggestions.",
    };
  }
}

export async function submitReviewAction(
  projectName: string,
  description: string,
  githubUrl: string,
  techStack: string
) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return { success: false, error: "Unauthorized. Please log in first." };
    }

    if (!projectName || !description || !techStack) {
      return { success: false, error: "Missing required project evaluation parameters." };
    }

    const review = await submitProjectReview(
      session.user.id,
      projectName,
      description,
      githubUrl,
      techStack
    );
    if (review && "success" in review && (review as any).success === false) {
      return review;
    }

    revalidatePath("/dashboard/projects/review");
    revalidatePath("/dashboard/projects");
    return { success: true, review };
  } catch (error: any) {
    console.error("[Project Mentor Action Error] Review failed:", error);
    return {
      success: false,
      error: error.message || "Failed to execute portfolio project review.",
    };
  }
}

export async function analyzeGithubAction(username: string) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return { success: false, error: "Unauthorized. Please log in first." };
    }

    if (!username || username.trim().length === 0) {
      return { success: false, error: "GitHub username cannot be empty." };
    }

    const profile = await analyzeGithubProfile(session.user.id, username);
    if (profile && "success" in profile && (profile as any).success === false) {
      return profile;
    }

    revalidatePath("/dashboard/projects/github");
    revalidatePath("/dashboard/projects");
    return { success: true, profile };
  } catch (error: any) {
    console.error("[Project Mentor Action Error] GitHub audit failed:", error);
    return {
      success: false,
      error: error.message || "Failed to run GitHub profile diagnostic.",
    };
  }
}
