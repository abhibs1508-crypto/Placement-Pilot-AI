"use server";

import { auth } from "@/auth";
import { revalidatePath } from "next/cache";
import {
  detectRoadmapPaths,
  createRoadmap,
  toggleMilestoneCompletion
} from "@/lib/services/roadmap";

export async function detectPathsAction(resumeId: string, targetGoal: string) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return { success: false, error: "Unauthorized. Please log in first." };
    }

    if (!resumeId) {
      return { success: false, error: "Please select an active resume version first." };
    }

    if (!targetGoal || targetGoal.trim().length === 0) {
      return { success: false, error: "Target career goal cannot be empty." };
    }

    const paths = await detectRoadmapPaths(session.user.id, resumeId, targetGoal);
    return { success: true, paths };
  } catch (error: any) {
    console.error("[Roadmap Action Error] Path detection failed:", error);
    return {
      success: false,
      error: error.message || "Failed to detect potential learning paths.",
    };
  }
}

export async function createRoadmapAction(
  resumeId: string,
  selectedCareerGoal: string,
  selectedPath: string,
  alignmentScore: string
) {
  // Log all roadmap generation parameters before submission
  console.log("[createRoadmapAction Parameters Submission Logging]:", {
    resumeId,
    selectedCareerGoal,
    selectedPath,
    alignmentScore
  });

  try {
    const session = await auth();
    if (!session?.user?.id) {
      return { success: false, error: "Unauthorized. Please log in first." };
    }

    if (!resumeId || !selectedCareerGoal || !selectedPath) {
      return { success: false, error: "Missing required roadmap generation parameters." };
    }

    const roadmap = await createRoadmap(
      session.user.id,
      resumeId,
      selectedCareerGoal,
      selectedPath,
      alignmentScore
    );

    revalidatePath("/dashboard/roadmap");
    return { success: true, roadmapId: roadmap.id };
  } catch (error: any) {
    console.error("[Roadmap Action Error] Generation failed:", error);
    return {
      success: false,
      error: error.message || "Failed to generate dynamic visual roadmap.",
    };
  }
}

export async function toggleMilestoneAction(roadmapId: string, milestoneId: string, completed: boolean) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return { success: false, error: "Unauthorized. Please log in first." };
    }

    if (!roadmapId || !milestoneId) {
      return { success: false, error: "Missing required milestone tracking parameters." };
    }

    const progress = await toggleMilestoneCompletion(session.user.id, roadmapId, milestoneId, completed);

    revalidatePath(`/dashboard/roadmap/${roadmapId}`);
    revalidatePath("/dashboard/roadmap");
    return { success: true, progress };
  } catch (error: any) {
    console.error("[Roadmap Action Error] Progress update failed:", error);
    return {
      success: false,
      error: error.message || "Failed to toggle milestone progress.",
    };
  }
}
