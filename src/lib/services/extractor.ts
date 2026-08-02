// @ts-ignore - Bypass pdf-parse index.js buggy debug block in Next.js environments
import _pdf from "pdf-parse/lib/pdf-parse.js";

// Interop handler for pdf-parse exports format in both Node ESM and CJS transpilation
const pdf = (typeof _pdf === "function" ? _pdf : (_pdf as any).default) as any;

/**
 * Parses and extracts readable plain text from a PDF document buffer using pdf-parse v1.1.1.
 * Enforces text content validation checks to reject empty or purely image-based PDFs.
 * Runs entirely on the server-side synchronously in-process without any browser worker threads.
 */
export async function extractTextFromPdf(pdfBuffer: Buffer): Promise<string> {
  try {
    // pdf-parse v1.1.1 is called as a function passing the buffer
    console.log("PDF Buffer Size:", pdfBuffer.length);

const data = await pdf(pdfBuffer);

console.log("Extracted Text Length:", data?.text?.length);    
    // Normalize and trim results
    const text = data.text ? data.text.trim() : "";
    
    if (!text) {
      throw new Error("This PDF document contains no readable text. It might be empty or consist purely of scanned images.");
    }
    
    return text;
  } catch (error: any) {
    console.error("[Text Extraction Service Error] PDF parsing failed:", error);
    
    // Throw friendly messages for corrupted or unreadable documents
    if (
      error.message && (
        error.message.toLowerCase().includes("structure") ||
        error.message.toLowerCase().includes("format") ||
        error.message.toLowerCase().includes("parse") ||
        error.message.toLowerCase().includes("invalid")
      )
    ) {
      throw new Error("The PDF file appears to be corrupted or saved in an unsupported format.");
    }
    
    throw new Error(error.message || "Failed to extract text from the selected PDF document.");
  }
}
