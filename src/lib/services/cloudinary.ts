import { v2 as cloudinary } from "cloudinary";

// Determine if we should use simulated Cloudinary services
const isMockCloudinary =
  !process.env.CLOUDINARY_CLOUD_NAME ||
  process.env.CLOUDINARY_CLOUD_NAME === "your_cloudinary_cloud_name" ||
  process.env.CLOUDINARY_CLOUD_NAME.startsWith("your_");

if (!isMockCloudinary) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });
} else {
  console.log("☁️ Cloudinary mock mode enabled (no valid cloud name found in environment).");
}

export interface CloudinaryUploadResult {
  secureUrl: string;
  publicId: string;
}

/**
 * Uploads a file buffer directly to Cloudinary storage.
 * Enforces raw format storage to preserve PDF file structures.
 */
export async function uploadResumeFile(fileBuffer: Buffer, fileName: string): Promise<CloudinaryUploadResult> {
  if (isMockCloudinary) {
    // Generate a mock asset payload
    const mockPublicId = `resumes/mock_${Date.now()}_${fileName.replace(/[^a-zA-Z0-9]/g, "_")}`;
    return {
      secureUrl: `https://res.cloudinary.com/mock-cloud/raw/upload/v12345/${mockPublicId}.pdf`,
      publicId: mockPublicId,
    };
  }

  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: "resumes",
        resource_type: "raw", // Keeps the original PDF format intact
        public_id: `${Date.now()}_${fileName.replace(/\.[^/.]+$/, "")}`, // Strip extension
      },
      (error, result) => {
        if (error || !result) {
          reject(new Error(error?.message || "Cloudinary upload failed"));
        } else {
          resolve({
            secureUrl: result.secure_url,
            publicId: result.public_id,
          });
        }
      }
    );
    uploadStream.end(fileBuffer);
  });
}

/**
 * Purges an asset from Cloudinary storage using its publicId.
 */
export async function deleteResumeFile(publicId: string): Promise<boolean> {
  if (isMockCloudinary) {
    console.log(`[Cloudinary Mock] Successfully purged publicId: ${publicId}`);
    return true;
  }

  return new Promise((resolve) => {
    cloudinary.uploader.destroy(
      publicId,
      { resource_type: "raw" },
      (error, result) => {
        if (error) {
          console.error(`[Cloudinary Error] Failed to purge publicId ${publicId}:`, error);
          resolve(false);
        } else {
          resolve(result?.result === "ok" || result?.result === "not found");
        }
      }
    );
  });
}
export { isMockCloudinary };
