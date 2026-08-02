import dotenv from "dotenv";
dotenv.config();

import { generateContent } from "./lib/ai/groq";

const resumeA = `
John Doe
Frontend Developer
Skills: React, Next.js, HTML, CSS, JavaScript, TypeScript, Tailwind.
Experience:
- Frontend Engineer at TechCorp: Created websites using React and Next.js.
`;

const resumeB = `
Alice Watson
Machine Learning Specialist
Skills: Python, TensorFlow, NumPy, Pandas, Scikit-Learn, PyTorch.
Experience:
- ML Researcher: Built models to optimize computer vision tasks using PyTorch.
`;

const resumeC = `
Bob Jenkins
DevOps and Cloud Engineer
Skills: AWS, Docker, Kubernetes, Terraform, Linux.
Experience:
- Cloud Operations Specialist: Orchestrated microservices on AWS using Docker.
`;

async function testStartInterview(resumeText: string, goal: string, type: string, label: string) {
  console.log(`\n==================================================`);
  console.log(`TESTING INTERVIEW START FOR: ${label} (Goal: ${goal}, Type: ${type})`);
  console.log(`==================================================`);

  const prompt = `
You are an expert technical interviewer and HR coach.
Generate the first highly customized interview question for a candidate.

Target Role: ${goal}
Interview Type: ${type}
Candidate Resume Text:
"""
${resumeText}
"""

You must return valid raw JSON only. Follow the exact structure:
{
  "question": "string"
}
`;

  try {
    const responseText = await generateContent(prompt, true);
    let cleanJson = responseText.trim();
    if (cleanJson.startsWith("```")) {
      cleanJson = cleanJson
        .replace(/^```json\s*/i, "")
        .replace(/```$/, "")
        .trim();
    }
    const result = JSON.parse(cleanJson);
    console.log(JSON.stringify(result, null, 2));
    return result;
  } catch (err: any) {
    console.error("Session start failed:", err.message);
  }
}

async function testEvaluation(question: string, answer: string) {
  console.log(`\n==================================================`);
  console.log(`TESTING EVALUATION`);
  console.log(`==================================================`);
  console.log(`Question: "${question}"`);
  console.log(`Answer: "${answer}"`);

  const prompt = `
You are an expert technical interviewer.
Evaluate the candidate's answer to the question below.

Question Asked: "${question}"
Candidate's Submitted Answer: "${answer}"

You must return valid raw JSON only. Follow the exact keys listed in the JSON structure below. No markdown wrappers, no backticks, no markdown code blocks, and no extra text.

JSON Response Schema (Strictly follow this structure):
{
  "technicalScore": number,
  "communicationScore": number,
  "confidenceScore": number,
  "overallScore": number,
  "strengths": string[],
  "weaknesses": string[],
  "improvements": string[],
  "betterAnswerExample": string,
  "expectedConcepts": string,
  "nextQuestion": "string"
}
`;

  try {
    const responseText = await generateContent(prompt, true);
    let cleanJson = responseText.trim();
    if (cleanJson.startsWith("```")) {
      cleanJson = cleanJson
        .replace(/^```json\s*/i, "")
        .replace(/```$/, "")
        .trim();
    }
    const result = JSON.parse(cleanJson);
    console.log(JSON.stringify(result, null, 2));
    return result;
  } catch (err: any) {
    console.error("Evaluation failed:", err.message);
  }
}

async function main() {
  console.log("Starting Mock Interview Agent Validation Test...");
  
  // 1. First question checks
  const qA = await testStartInterview(resumeA, "Frontend Developer", "Technical", "Resume A");
  const qB = await testStartInterview(resumeB, "AI Engineer", "Technical", "Resume B");
  const qC = await testStartInterview(resumeC, "DevOps Engineer", "Technical", "Resume C");

  // 2. Evaluation checks
  let evalRes = null;
  if (qA && qA.question) {
    evalRes = await testEvaluation(qA.question, "React is a framework.");
  }

  console.log("\n==================================================");
  console.log("MOCK INTERVIEW VALIDATION SUMMARY:");
  console.log("==================================================");
  if (qA && qB && qC && evalRes) {
    console.log("Resume A First Question:", qA.question);
    console.log("Resume B First Question:", qB.question);
    console.log("Resume C First Question:", qC.question);
    
    console.log("Answer Accuracy Evaluation Score:", evalRes.overallScore);
    console.log("AI Evaluation strengths:", evalRes.strengths.slice(0, 3));

    // Dynamic checks
    const diffQuestions = qA.question !== qB.question;
    console.log("Questions differ dynamically between Resume A and Resume B:", diffQuestions);

    const isScoreDynamic = evalRes.overallScore < 85; // React is a library, not a framework, so overall score should be lower.
    console.log("Evaluation score is critical and dynamic (inaccurate answer scored < 85%):", isScoreDynamic);

    const pass = diffQuestions && isScoreDynamic;
    console.log(`\nMock Interview Agent Status: ${pass ? "✅ PASSED (AI Interviewer fully dynamic and active)" : "❌ FAILED"}`);
  } else {
    console.log("Validation Failed: Could not get complete results from Groq.");
  }
}

main();
