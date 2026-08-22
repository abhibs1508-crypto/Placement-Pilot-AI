"use server";

import { auth } from "@/auth";
import { revalidatePath } from "next/cache";
import {
  getGamificationOverview,
  getLeaderboardData,
} from "@/lib/services/gamification";

export async function getGamificationOverviewAction() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return { success: false, error: "Unauthorized. Please log in first." };
    }

    const data = await getGamificationOverview(session.user.id);
    if (data && "success" in data && data.success === false) {
      return data;
    }
    return { success: true, data };
  } catch (error: any) {
    console.error("[Gamification Action Error] Fetch failed:", error);
    return {
      success: false,
      error: error.message || "Failed to load gamification parameters.",
    };
  }
}

export async function getLeaderboardAction(category?: string) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return { success: false, error: "Unauthorized. Please log in first." };
    }

    const data = await getLeaderboardData(category || "Overall");
    return { success: true, data };
  } catch (error: any) {
    console.error("[Leaderboard Action Error] Fetch failed:", error);
    return {
      success: false,
      error: error.message || "Failed to load leaderboard data.",
    };
  }
}
