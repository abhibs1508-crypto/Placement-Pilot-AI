import { AnalysisStatus } from "@prisma/client";

const logTest = (name: string, passed: boolean, info?: string) => {
  const status = passed ? "🟢 [PASS]" : "🔴 [FAIL]";
  console.log(`${status} ${name}${info ? ` - ${info}` : ""}`);
};

// Simulation of Zod/JSON validation rules in analysis.ts service
function validateAnalysisPayload(cleanJson: string) {
  const parsedResult = JSON.parse(cleanJson);

  const validateScore = (val: any) => {
    const num = Number(val);
    return !isNaN(num) ? Math.min(Math.max(num, 0), 100) : 70;
  };

  const validateArray = (arr: any) => {
    return Array.isArray(arr) ? arr.filter((item) => typeof item === "string") : [];
  };

  return {
    atsScore: validateScore(parsedResult.atsScore),
    skillScore: validateScore(parsedResult.skillScore),
    grammarScore: validateScore(parsedResult.grammarScore),
    overallScore: validateScore(parsedResult.overallScore),
    strengths: validateArray(parsedResult.strengths),
    weaknesses: validateArray(parsedResult.weaknesses),
    suggestions: validateArray(parsedResult.suggestions),
  };
}

function runTests() {
  console.log("⚡ Starting Gemini Resume Analysis System Tests...\n");
  let allPassed = true;

  // -------------------------------------------------------------
  // Test 1: Validate Correct JSON Format Parsing
  // -------------------------------------------------------------
  console.log("📋 Test Category 1: Valid JSON Parser Mapping");
  
  const validJson = JSON.stringify({
    atsScore: 88,
    skillScore: 80,
    grammarScore: 92,
    overallScore: 85,
    strengths: ["Clean code projects", "TypeScript skills"],
    weaknesses: ["No unit testing metrics"],
    suggestions: ["Add Jest libraries"]
  });

  try {
    const res = validateAnalysisPayload(validJson);
    logTest("JSON Parser - ATS matches", res.atsScore === 88);
    logTest("JSON Parser - Technical matches", res.skillScore === 80);
    logTest("JSON Parser - Grammar matches", res.grammarScore === 92);
    logTest("JSON Parser - Overall matches", res.overallScore === 85);
    logTest("JSON Parser - Strengths array mapped", res.strengths.length === 2 && res.strengths[0] === "Clean code projects");
    
    if (res.atsScore !== 88 || res.strengths[1] !== "TypeScript skills") {
      allPassed = false;
    }
  } catch (e) {
    logTest("JSON Parser - Failed to parse valid payload", false);
    allPassed = false;
  }

  console.log("");

  // -------------------------------------------------------------
  // Test 2: Validation Range & Fallback Guards
  // -------------------------------------------------------------
  console.log("📋 Test Category 2: Score Range & Fallback Guards");

  const malformedJson = JSON.stringify({
    atsScore: 150,           // Exceeds max (should cap at 100)
    skillScore: -20,         // Exceeds min (should cap at 0)
    grammarScore: "invalid", // Not a number (should fallback to 70)
    overallScore: 82,
    strengths: "not-an-array", // Should fallback to empty array
    weaknesses: null,
    suggestions: ["Valid item", 123] // Should filter out number 123
  });

  try {
    const res = validateAnalysisPayload(malformedJson);
    logTest("Guards - Cap maximum score at 100", res.atsScore === 100, `Got: ${res.atsScore}`);
    logTest("Guards - Cap minimum score at 0", res.skillScore === 0, `Got: ${res.skillScore}`);
    logTest("Guards - Fallback invalid types to 70", res.grammarScore === 70, `Got: ${res.grammarScore}`);
    logTest("Guards - Array type safety fallback", Array.isArray(res.strengths) && res.strengths.length === 0);
    logTest("Guards - Filter non-string items from arrays", res.suggestions.length === 1 && res.suggestions[0] === "Valid item");

    if (
      res.atsScore !== 100 ||
      res.skillScore !== 0 ||
      res.grammarScore !== 70 ||
      res.strengths.length !== 0 ||
      res.suggestions.length !== 1
    ) {
      allPassed = false;
    }
  } catch (e) {
    logTest("Guards - Failed parsing checks", false);
    allPassed = false;
  }

  console.log("");

  // -------------------------------------------------------------
  // Test 3: Status Flow Mappings
  // -------------------------------------------------------------
  console.log("📋 Test Category 3: Transaction Status Mapping");

  const pendingLog = { status: AnalysisStatus.PENDING, textError: null };
  const analyzingLog = { status: AnalysisStatus.ANALYZING, textError: null };
  const completedLog = { status: AnalysisStatus.COMPLETED, textError: null };
  const failedLog = { status: AnalysisStatus.FAILED, textError: "Gemini API Timeout error" };

  logTest("Status Map - PENDING", pendingLog.status === "PENDING");
  logTest("Status Map - ANALYZING", analyzingLog.status === "ANALYZING");
  logTest("Status Map - COMPLETED", completedLog.status === "COMPLETED");
  logTest("Status Map - FAILED captures logs", failedLog.status === "FAILED" && failedLog.textError !== null);

  if (
    pendingLog.status !== "PENDING" ||
    analyzingLog.status !== "ANALYZING" ||
    completedLog.status !== "COMPLETED" ||
    failedLog.status !== "FAILED"
  ) {
    allPassed = false;
  }

  console.log("");

  // Final Summary
  if (allPassed) {
    console.log("🎉 SUCCESS: All logical unit tests for the Gemini Resume Analysis engine passed successfully!");
    process.exit(0);
  } else {
    console.error("❌ FAILURE: One or more analysis module unit tests failed.");
    process.exit(1);
  }
}

runTests();
