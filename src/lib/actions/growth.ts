"use server";

import { auth } from "@/auth";
import { revalidatePath } from "next/cache";
import { getGrowthDashboardData } from "@/lib/services/growth";

export async function getGrowthIntelligenceAction() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return { success: false, error: "Unauthorized. Please log in first." };
    }

    const data = await getGrowthDashboardData(session.user.id);
    if (data && "success" in data && data.success === false) {
      return data;
    }
    revalidatePath("/dashboard/growth");
    return { success: true, data };
  } catch (error: any) {
    console.error("[Growth Intelligence Action Error] Retrieval failed:", error);
    return {
      success: false,
      error: error.message || "Failed to compile career growth snapshots.",
    };
  }
}
