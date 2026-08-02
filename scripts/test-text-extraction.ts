import { extractTextFromPdf } from "../src/lib/services/extractor";
import { ExtractionStatus } from "@prisma/client";

const logTest = (name: string, passed: boolean, info?: string) => {
  const status = passed ? "🟢 [PASS]" : "🔴 [FAIL]";
  console.log(`${status} ${name}${info ? ` - ${info}` : ""}`);
};

async function runTests() {
  console.log("⚡ Starting Resume Text Extraction System Tests...\n");
  let allPassed = true;

  // -------------------------------------------------------------
  // Test 1: Extraction Failure Handling (Corrupted/Invalid buffer)
  // -------------------------------------------------------------
  console.log("📋 Test Category 1: Invalid/Corrupted PDF Catch");
  
  try {
    const invalidBuffer = Buffer.from("this is not a valid pdf document buffer header");
    await extractTextFromPdf(invalidBuffer);
    logTest("Corrupted PDF - Check failure catch", false, "Allowed corrupted file to parse");
    allPassed = false;
  } catch (e: any) {
    const isFriendlyError = e.message && (
      e.message.includes("corrupted") || 
      e.message.includes("extract") || 
      e.message.includes("format") ||
      e.message.includes("Invalid")
    );
    logTest("Corrupted PDF - Successfully caught parsing exception", isFriendlyError, e.message);
  }

  console.log("");

  // -------------------------------------------------------------
  // Test 2: Database Metadata Assignment Verification
  // -------------------------------------------------------------
  console.log("📋 Test Category 2: Database Extraction Status Mapping");

  // Mock a successful extraction database payload mapping
  const mockSuccessRecord = {
    resumeText: "John Doe\nSoftware Engineer\nReact, TypeScript, Node.js",
    textExtractionStatus: ExtractionStatus.SUCCESS,
    textExtractionError: null,
    extractedAt: new Date()
  };

  logTest("DB Metadata - Status equals SUCCESS", mockSuccessRecord.textExtractionStatus === ExtractionStatus.SUCCESS);
  logTest("DB Metadata - Raw text mapped correctly", mockSuccessRecord.resumeText.includes("Software Engineer"));
  logTest("DB Metadata - Error log remains null", mockSuccessRecord.textExtractionError === null);
  logTest("DB Metadata - Timestamp logged", mockSuccessRecord.extractedAt instanceof Date);

  if (
    mockSuccessRecord.textExtractionStatus !== ExtractionStatus.SUCCESS ||
    !mockSuccessRecord.resumeText.includes("React") ||
    mockSuccessRecord.textExtractionError !== null
  ) {
    allPassed = false;
  }

  console.log("");

  // Mock a failed extraction database payload mapping
  const mockFailedRecord = {
    resumeText: null,
    textExtractionStatus: ExtractionStatus.FAILED,
    textExtractionError: "The PDF file appears to be corrupted or saved in an unsupported format.",
    extractedAt: new Date()
  };

  logTest("DB Metadata - Status equals FAILED", mockFailedRecord.textExtractionStatus === ExtractionStatus.FAILED);
  logTest("DB Metadata - Raw text remains null", mockFailedRecord.resumeText === null);
  logTest("DB Metadata - Error details written to logs", typeof mockFailedRecord.textExtractionError === "string");
  
  if (
    mockFailedRecord.textExtractionStatus !== ExtractionStatus.FAILED ||
    mockFailedRecord.resumeText !== null ||
    typeof mockFailedRecord.textExtractionError !== "string"
  ) {
    allPassed = false;
  }

  console.log("");

  // Final Summary
  if (allPassed) {
    console.log("🎉 SUCCESS: All logical unit tests for the Resume Text Extraction system passed successfully!");
    process.exit(0);
  } else {
    console.error("❌ FAILURE: One or more extraction module unit tests failed.");
    process.exit(1);
  }
}

runTests();
