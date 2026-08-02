import { v2 as cloudinary } from "cloudinary";

/**
 * Cloudinary API client configuration.
 * Configured using secure environment variables.
 * Used for storing and retrieving uploaded resumes, profile photos, and reports.
 */
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true,
});

export default cloudinary;
