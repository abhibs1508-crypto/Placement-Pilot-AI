"use server";

import { auth } from "@/auth";
import { revalidatePath } from "next/cache";
import {
  getAgentOverview,
  chatWithAgent,
  simulateWhatIf,
} from "@/lib/services/careerAgent";

export async function getAgentOverviewAction() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return { success: false, error: "Unauthorized. Please log in first." };
    }

    const data = await getAgentOverview(session.user.id);
    if (data && "success" in data && data.success === false) {
      return data;
    }
    return { success: true, data };
  } catch (error: any) {
    console.error("[Career Agent Action Error] Fetch failed:", error);
    return {
      success: false,
      error: error.message || "Failed to load career agent parameters.",
    };
  }
}

export async function chatWithAgentAction(message: string, history: any[] = []) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return { success: false, error: "Unauthorized. Please log in first." };
    }

    if (!message || message.trim().length === 0) {
      return { success: false, error: "Message cannot be empty." };
    }

    const reply = await chatWithAgent(session.user.id, message, history);
    return { success: true, reply };
  } catch (error: any) {
    console.error("[Career Agent Chat Action Error] Inquiry failed:", error);
    return {
      success: false,
      error: error.message || "Failed to process AI copilot query.",
    };
  }
}

export async function simulateWhatIfAction(actionText: string) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return { success: false, error: "Unauthorized. Please log in first." };
    }

    if (!actionText || actionText.trim().length === 0) {
      return { success: false, error: "Simulation action description is required." };
    }

    const result = await simulateWhatIf(session.user.id, actionText);
    if (result && "success" in result && result.success === false) {
      return result;
    }
    return { success: true, data: result };
  } catch (error: any) {
    console.error("[WhatIf Simulation Action Error] Failed:", error);
    return {
      success: false,
      error: error.message || "Failed to simulate hypothetical action.",
    };
  }
}
