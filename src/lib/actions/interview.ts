"use server";

import { auth } from "@/auth";
import { revalidatePath } from "next/cache";
import {
  startInterviewSession,
  submitAnswerAndGetNext,
  finalizeSession
} from "@/lib/services/interview";

export async function startInterviewAction(
  resumeId: string,
  targetRole: string,
  interviewType: string,
  interviewMode: string = "Text"
) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return { success: false, error: "Unauthorized. Please log in first." };
    }

    if (!resumeId || !targetRole || !interviewType) {
      return { success: false, error: "Missing required mock interview setup parameters." };
    }

    const interviewSession = await startInterviewSession(
      session.user.id,
      resumeId,
      targetRole,
      interviewType,
      interviewMode
    );
    if (interviewSession && "success" in interviewSession && (interviewSession as any).success === false) {
      return interviewSession;
    }

    revalidatePath("/dashboard/interview");
    return { success: true, sessionId: (interviewSession as any).id };
  } catch (error: any) {
    console.error("[Interview Action Error] Session instantiation failed:", error);
    return {
      success: false,
      error: error.message || "Failed to start mock interview session.",
    };
  }
}

export async function submitAnswerAction(
  sessionId: string,
  questionId: string,
  userAnswer: string,
  userLanguage: string = "English"
) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return { success: false, error: "Unauthorized. Please log in first." };
    }

    if (!sessionId || !questionId) {
      return { success: false, error: "Missing required answer submission parameters." };
    }

    const result = await submitAnswerAndGetNext(
      session.user.id,
      sessionId,
      questionId,
      userAnswer,
      userLanguage
    );
    if (result && "success" in result && (result as any).success === false) {
      return result;
    }

    revalidatePath("/dashboard/interview");
    return { success: true, ...result };
  } catch (error: any) {
    console.error("[Interview Action Error] Answer submission failed:", error);
    return {
      success: false,
      error: error.message || "Failed to submit answer and load next question.",
    };
  }
}

export async function finalizeSessionAction(sessionId: string) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return { success: false, error: "Unauthorized. Please log in first." };
    }

    if (!sessionId) {
      return { success: false, error: "Missing required finalization parameters." };
    }

    const finalizedSession = await finalizeSession(session.user.id, sessionId);

    revalidatePath("/dashboard/interview");
    return { success: true, session: finalizedSession };
  } catch (error: any) {
    console.error("[Interview Action Error] Finalization failed:", error);
    return {
      success: false,
      error: error.message || "Failed to calculate cumulative mock interview scores.",
    };
  }
}
