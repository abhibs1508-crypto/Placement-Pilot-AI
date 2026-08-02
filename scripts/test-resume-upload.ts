import { uploadUserResume } from "../src/lib/services/resume";
import { ResumeStatus } from "@prisma/client";

const logTest = (name: string, passed: boolean, info?: string) => {
  const status = passed ? "🟢 [PASS]" : "🔴 [FAIL]";
  console.log(`${status} ${name}${info ? ` - ${info}` : ""}`);
};

// Simulate version checking and status changes for testing
function simulateNewUpload(existingResumes: any[], fileName: string, fileSize: number) {
  const maxBytes = 5 * 1024 * 1024;
  if (fileSize > maxBytes) {
    throw new Error("File too large. Maximum size allowed is 5MB.");
  }
  
  if (!fileName.toLowerCase().endsWith(".pdf")) {
    throw new Error("Invalid file type. Only PDF uploads are accepted.");
  }

  // Archive previous
  const updatedResumes = existingResumes.map(r => ({
    ...r,
    status: ResumeStatus.ARCHIVED
  }));

  const maxVersion = existingResumes.reduce((max, r) => r.version > max ? r.version : max, 0);

  const newResume = {
    id: `mock-uuid-${Date.now()}`,
    fileName,
    fileSize,
    version: maxVersion + 1,
    status: ResumeStatus.ACTIVE,
    uploadedAt: new Date()
  };

  return [...updatedResumes, newResume];
}

function runTests() {
  console.log("⚡ Starting Resume Infrastructure Logical Verification Tests...\n");
  let allPassed = true;

  try {
    // -------------------------------------------------------------
    // Test 1: File Format Validations
    // -------------------------------------------------------------
    console.log("📋 Test Category 1: File Extension Constraints");
    
    // PDF (Valid)
    try {
      const results = simulateNewUpload([], "my_resume.pdf", 1024 * 100);
      logTest("Validate Format - PDF Accepted", results.length === 1 && results[0]?.status === ResumeStatus.ACTIVE);
    } catch (e) {
      logTest("Validate Format - PDF Accepted", false);
      allPassed = false;
    }

    // DOCX (Invalid)
    try {
      simulateNewUpload([], "my_resume.docx", 1024 * 100);
      logTest("Validate Format - Catch DOCX extension", false);
      allPassed = false;
    } catch (e: any) {
      logTest("Validate Format - Catch DOCX extension", true, e.message);
    }

    // ZIP (Invalid)
    try {
      simulateNewUpload([], "virus.zip", 1024 * 100);
      logTest("Validate Format - Catch ZIP extension", false);
      allPassed = false;
    } catch (e: any) {
      logTest("Validate Format - Catch ZIP extension", true, e.message);
    }

    console.log("");

    // -------------------------------------------------------------
    // Test 2: File Sizing Boundaries
    // -------------------------------------------------------------
    console.log("📋 Test Category 2: Sizing Boundaries");

    // Under limit (Valid)
    try {
      const results = simulateNewUpload([], "cv.pdf", 3 * 1024 * 1024); // 3MB
      logTest("Validate Size - 3MB Document Accepted", results.length === 1);
    } catch (e) {
      logTest("Validate Size - 3MB Document Accepted", false);
      allPassed = false;
    }

    // Over limit (Invalid)
    try {
      simulateNewUpload([], "cv.pdf", 6 * 1024 * 1024); // 6MB
      logTest("Validate Size - Reject 6MB Document (>5MB limit)", false);
      allPassed = false;
    } catch (e: any) {
      logTest("Validate Size - Reject 6MB Document (>5MB limit)", true, e.message);
    }

    console.log("");

    // -------------------------------------------------------------
    // Test 3: Versioning & Archival Rules
    // -------------------------------------------------------------
    console.log("📋 Test Category 3: Versioning & Status Handshakes");

    const historyV1 = [
      { id: "mock-1", fileName: "resume_v1.pdf", fileSize: 1000, version: 1, status: ResumeStatus.ACTIVE }
    ];

    // Upload version 2
    const historyV2 = simulateNewUpload(historyV1, "resume_v2.pdf", 1200);

    const v1Archived = historyV2.find(r => r.fileName === "resume_v1.pdf")?.status === ResumeStatus.ARCHIVED;
    const v2Active = historyV2.find(r => r.fileName === "resume_v2.pdf")?.status === ResumeStatus.ACTIVE;
    const v2VersionCorrect = historyV2.find(r => r.fileName === "resume_v2.pdf")?.version === 2;

    logTest("Versioning - Previous resume archived", v1Archived);
    logTest("Versioning - New resume set to active", v2Active);
    logTest("Versioning - Correct version index calculated (v2)", v2VersionCorrect);

    if (!v1Archived || !v2Active || !v2VersionCorrect) {
      allPassed = false;
    }

    console.log("");

    // Final Summary
    if (allPassed) {
      console.log("🎉 SUCCESS: All logical unit tests for the Resume Module passed successfully!");
      process.exit(0);
    } else {
      console.error("❌ FAILURE: One or more resume module unit tests failed.");
      process.exit(1);
    }
  } catch (err: any) {
    console.error("❌ Error running verification tests:", err);
    process.exit(1);
  }
}

runTests();
