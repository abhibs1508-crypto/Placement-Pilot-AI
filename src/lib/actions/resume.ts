"use server";

import { auth } from "@/auth";
import { revalidatePath } from "next/cache";
import { uploadUserResume, deleteUserResume } from "@/lib/services/resume";

/**
 * Server Action to securely upload a PDF resume.
 * Converts the file to an ArrayBuffer and forwards it to the Resume Service.
 */
export async function uploadResumeAction(formData: FormData) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return { success: false, error: "Unauthorized. Please log in first." };
    }

    const file = formData.get("file") as File | null;
    if (!file || file.size === 0) {
      return { success: false, error: "Please select a valid file to upload." };
    }

    // Convert File to Buffer
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // Call service to run validation, storage uploads, and DB inserts
    const resume = await uploadUserResume(
      session.user.id,
      buffer,
      file.name,
      file.size
    );

    revalidatePath("/dashboard/resume");
    return {
      success: true,
      message: "Resume uploaded successfully!",
      resumeId: resume.id,
    };
  } catch (error: any) {
    console.error("[Resume Action Error] Upload action failed:", error);
    return {
      success: false,
      error: error.message || "Failed to upload resume file.",
    };
  }
}

/**
 * Server Action to delete a resume by ID.
 * Verifies user ownership before deleting from the DB and storage.
 */
export async function deleteResumeAction(resumeId: string) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return { success: false, error: "Unauthorized. Please log in first." };
    }

    const result = await deleteUserResume(session.user.id, resumeId);
    
    revalidatePath("/dashboard/resume");
    return result;
  } catch (error: any) {
    console.error("[Resume Action Error] Delete action failed:", error);
    return {
      success: false,
      error: error.message || "Failed to delete the resume.",
    };
  }
}
