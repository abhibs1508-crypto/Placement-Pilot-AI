"use server";

import { auth } from "@/auth";
import { revalidatePath } from "next/cache";
import { analyzeResume } from "@/lib/services/analysis";

/**
 * Server Action to securely analyze a resume.
 * Verifies authentication status before executing the Groq analysis service.
 */
export async function analyzeResumeAction(resumeId: string) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return { success: false, error: "Unauthorized. Please log in first." };
    }

    const analysis = await analyzeResume(session.user.id, resumeId);
    if (analysis && "success" in analysis && analysis.success === false) {
      return analysis;
    }

    revalidatePath("/dashboard/resume");
    return {
      success: true,
      message: "Resume analysis completed successfully!",
      analysisId: (analysis as any).id,
    };
  } catch (error: any) {
    console.error("[Resume Analysis Action Error] Execution failed:", error);
    return {
      success: false,
      error: error.message || "Failed to complete resume analysis.",
    };
  }
}
