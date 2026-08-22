"use server";

import { auth } from "@/auth";
import { revalidatePath } from "next/cache";
import { generatePlacementReadiness } from "@/lib/services/readiness";

export async function generateReadinessAction(resumeId: string) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return { success: false, error: "Unauthorized. Please log in first." };
    }

    if (!resumeId) {
      return { success: false, error: "Please select a resume version for readiness evaluation." };
    }

    const readinessReport = await generatePlacementReadiness(session.user.id, resumeId);
    if (readinessReport && "success" in readinessReport && (readinessReport as any).success === false) {
      return readinessReport;
    }

    revalidatePath("/dashboard/readiness");
    return {
      success: true,
      message: "Placement readiness evaluation completed successfully!",
      readinessReport,
    };
  } catch (error: any) {
    console.error("[Placement Readiness Action Error] Execution failed:", error);
    return {
      success: false,
      error: error.message || "Failed to complete placement readiness evaluation.",
    };
  }
}
