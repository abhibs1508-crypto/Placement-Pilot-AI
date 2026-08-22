"use server";

import { auth } from "@/auth";
import { revalidatePath } from "next/cache";
import { createJobMatch } from "@/lib/services/jobMatch";

export async function createJobMatchAction(
  resumeId: string,
  jobTitle: string,
  companyName: string | null,
  jobDescription: string
) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return { success: false, error: "Unauthorized. Please log in first." };
    }

    if (!resumeId) {
      return { success: false, error: "Please select a resume version for analysis." };
    }

    if (!jobTitle || jobTitle.trim().length === 0) {
      return { success: false, error: "Please enter a valid job title." };
    }

    if (!jobDescription || jobDescription.trim().length === 0) {
      return { success: false, error: "Please enter the job description text." };
    }

    const match = await createJobMatch(
      session.user.id,
      resumeId,
      jobTitle,
      companyName,
      jobDescription
    );
    if (match && "success" in match && (match as any).success === false) {
      return match;
    }

    revalidatePath("/dashboard/job-match");
    return {
      success: true,
      message: "Job match analysis completed successfully!",
      matchId: (match as any).id,
      match,
    };
  } catch (error: any) {
    console.error("[Job Match Action Error] Execution failed:", error);
    return {
      success: false,
      error: error.message || "Failed to complete job match analysis.",
    };
  }
}
