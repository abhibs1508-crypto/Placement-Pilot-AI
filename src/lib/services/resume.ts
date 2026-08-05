import { db } from "@/db/client";
// import { ResumeStatus, ActivityType, ExtractionStatus } from "@prisma/client";
import { uploadResumeFile, deleteResumeFile } from "./cloudinary";
import { logActivity } from "./activity";
import { extractTextFromPdf } from "./extractor";
type ResumeStatus = "ACTIVE" | "ARCHIVED";
type ExtractionStatus = "PENDING" | "SUCCESS" | "FAILED";
type ActivityType = "PROFILE_CREATED" | "PROFILE_UPDATED" | "SKILL_ADDED" | "SKILL_DELETED" | "RESUME_UPLOADED";

const TRANSACTION_OPTIONS = {
  maxWait: 10000,
  timeout: 60000,
};

/**
 * Retrieves all resumes associated with a specific user, sorted by version descending.
 */
export async function getUserResumes(userId: string) {
  try {
    return await db.resume.findMany({
      where: { userId },
      orderBy: { version: "desc" },
      include: { analysis: true },
    });
  } catch (error) {
    console.error("[Resume Service Error] Failed to get user resumes:", error);
    return [];
  }
}

/**
 * Handles validation, Cloudinary storage transmission, version calculation,
 * and database insertion of a new resume document.
 */
export async function uploadUserResume(
  userId: string,
  fileBuffer: Buffer,
  fileName: string,
  fileSize: number
) {
  // 1. Validation Checks
  const maxBytes = 5 * 1024 * 1024; // 5 MB
  if (fileSize > maxBytes) {
    throw new Error("File too large. Maximum size allowed is 5MB.");
  }

  const isPdf = fileName.toLowerCase().endsWith(".pdf");
  if (!isPdf) {
    throw new Error("Invalid file type. Only PDF uploads are accepted.");
  }

  // Double check file header bytes for PDF signature (%PDF-)
  if (fileBuffer.length >= 4) {
    const pdfSig = fileBuffer.toString("ascii", 0, 4);
    if (pdfSig !== "%PDF") {
      throw new Error("Validation check failed. The file is not a valid PDF document.");
    }
  }

  try {
    // 2. Upload file to Cloudinary (STRICTLY OUTSIDE TRANSACTION)
    const cloudinaryResult = await uploadResumeFile(fileBuffer, fileName);

    // 3. Extract plain text from PDF buffer (STRICTLY OUTSIDE TRANSACTION)
    let extractedText: string | null = null;
    let extractionStatus: ExtractionStatus = "SUCCESS";
    let extractionError: string | null = null;

    try {
      console.log("Uploading Resume:", fileName, "Buffer Size:", fileBuffer.length);
      extractedText = await extractTextFromPdf(fileBuffer);
      console.log("Extracted Text Length:", extractedText?.length ?? 0);
    } catch (extractError: any) {
      console.warn("[Text Extraction Warning] PDF parser failed:", extractError.message);
      extractionStatus = "FAILED";
      extractionError = extractError.message || "Failed to extract text from the PDF file.";
    }

    // 4. Database operations inside a transaction (Fast atomic DB writes only)
    return await db.$transaction(
      async (tx: any) => {
        // Find current max version for this user
        const latestResume = await tx.resume.findFirst({
          where: { userId },
          orderBy: { version: "desc" },
        });

        const nextVersion = latestResume ? latestResume.version + 1 : 1;

        // Archive all previous resumes
        await tx.resume.updateMany({
          where: { userId, status: "ACTIVE" },
          data: { status: "ARCHIVED" },
        });

        // Create new resume record
        const resume = await tx.resume.create({
          data: {
            userId,
            fileName,
            fileUrl: cloudinaryResult.secureUrl,
            fileSize,
            publicId: cloudinaryResult.publicId,
            version: nextVersion,
            status: "ACTIVE",
            resumeText: extractedText,
            textExtractionStatus: extractionStatus,
            textExtractionError: extractionError,
            extractedAt: new Date(),
          },
        });

        // Sync user profile's resumeUrl column
        const profile = await tx.profile.findUnique({
          where: { userId },
        });

        if (profile) {
          await tx.profile.update({
            where: { userId },
            data: { resumeUrl: cloudinaryResult.secureUrl },
          });
        }

        // Log system activity event
        await logActivity(
          userId,
          "RESUME_UPLOADED" as any,
          `Uploaded resume version ${nextVersion}: ${fileName}`
        );

        return resume;
      },
      TRANSACTION_OPTIONS
    );
  } catch (error: any) {
    console.error("[Resume Service Error] Upload failed:", error);
    throw new Error(error.message || "File upload failed due to storage or database constraints.");
  }
}

/**
 * Deletes a resume record from the database and purges its storage asset on Cloudinary.
 */
export async function deleteUserResume(userId: string, resumeId: string) {
  try {
    // 1. Verify ownership and get publicId
    const resume = await db.resume.findUnique({
      where: { id: resumeId },
    });

    if (!resume || resume.userId !== userId) {
      throw new Error("Resume not found or unauthorized deletion attempt.");
    }

    // 2. Delete asset from Cloudinary (STRICTLY OUTSIDE TRANSACTION)
    if (resume.publicId) {
      await deleteResumeFile(resume.publicId);
    }

    // 3. Database operations inside transaction
    await db.$transaction(
      async (tx) => {
        // Delete metadata record
        await tx.resume.delete({
          where: { id: resumeId },
        });

        // If we just deleted the ACTIVE resume, restore the next newest as active
        if (resume.status === "ACTIVE") {
          const nextNewest = await tx.resume.findFirst({
            where: { userId },
            orderBy: { version: "desc" },
          });

          if (nextNewest) {
            await tx.resume.update({
              where: { id: nextNewest.id },
              data: { status: "ACTIVE" },
            });

            // Sync user profile's resumeUrl column to the restored active resume
            await tx.profile.update({
              where: { userId },
              data: { resumeUrl: nextNewest.fileUrl },
            });
          } else {
            // No resumes remain, clear user profile's resumeUrl
            await tx.profile.update({
              where: { userId },
              data: { resumeUrl: null },
            });
          }
        }
      },
      TRANSACTION_OPTIONS
    );

    // 4. Log activity
    await logActivity(
      userId,
      "PROFILE_UPDATED" as any,
      `Deleted resume version ${resume.version}: ${resume.fileName}`
    );

    return { success: true };
  } catch (error: any) {
    console.error("[Resume Service Error] Deletion failed:", error);
    throw new Error(error.message || "Failed to delete resume record.");
  }
}
