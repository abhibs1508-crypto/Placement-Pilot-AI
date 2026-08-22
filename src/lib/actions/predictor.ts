"use server";

import { auth } from "@/auth";
import { revalidatePath } from "next/cache";
import { getPlacementForecast } from "@/lib/services/predictor";

export async function getPlacementForecastAction() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return { success: false, error: "Unauthorized. Please log in first." };
    }

    const data = await getPlacementForecast(session.user.id);
    if (data && "success" in data && data.success === false) {
      return data;
    }
    revalidatePath("/dashboard/predictor");
    return { success: true, data };
  } catch (error: any) {
    console.error("[Predictor Action Error] Forecast compile failed:", error);
    return {
      success: false,
      error: error.message || "Failed to compile predictive placement forecasts.",
    };
  }
}
