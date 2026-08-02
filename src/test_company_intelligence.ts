import dotenv from "dotenv";
dotenv.config();

import { generateContent } from "./lib/ai/groq";

const resumeA = `
John Doe
Frontend Developer
Skills: React, Next.js, HTML, CSS, JavaScript, TypeScript, Tailwind.
`;

const resumeB = `
Alice Watson
Machine Learning Specialist
Skills: Python, TensorFlow, NumPy, Pandas, Scikit-Learn, PyTorch.
`;

const resumeC = `
Bob Jenkins
DevOps and Cloud Engineer
Skills: AWS, Docker, Kubernetes, Terraform, Linux.
`;

async function testCompanyIntelligence(resumeText: string, goal: string, label: string) {
  console.log(`\n==================================================`);
  console.log(`TESTING COMPANY INTELLIGENCE FOR: ${label} (Goal: ${goal})`);
  console.log(`==================================================`);

  const prompt = `
You are a senior AI Career Coach and Technical Recruiter.
Given the candidate's target role and skills below, evaluate readiness for top companies (Google, Microsoft, Amazon, Adobe, Infosys, TCS), missing skills gap, and company project recommendations.

Target Role: ${goal}
Current Resume Skills: ${resumeText}

You must return valid raw JSON only. Follow the exact structure:
{
  "companyReadiness": [
    {
      "companyName": "string",
      "readinessScore": number,
      "targetRole": "string",
      "tier": "string",
      "requiredSkills": ["string"],
      "missingSkills": ["string"]
    }
  ],
  "companyGapAnalysis": [
    {
      "companyName": "string",
      "missingSkills": ["string"],
      "missingProjects": ["string"],
      "missingPrep": ["string"],
      "missingExperience": ["string"]
    }
  ],
  "careerTwin": [
    {
      "profileName": "string",
      "percentage": number
    }
  ]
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
    console.error("Company intelligence generation failed:", err.message);
  }
}

async function main() {
  console.log("Starting Company Intelligence Hub Validation Test...");

  const cA = await testCompanyIntelligence(resumeA, "Frontend Developer", "Resume A");
  const cB = await testCompanyIntelligence(resumeB, "AI Engineer", "Resume B");
  const cC = await testCompanyIntelligence(resumeC, "DevOps Engineer", "Resume C");

  console.log("\n==================================================");
  console.log("COMPANY INTELLIGENCE VALIDATION SUMMARY:");
  console.log("==================================================");
  if (cA && cB && cC) {
    const twinA = cA.careerTwin?.[0]?.profileName || "";
    const twinB = cB.careerTwin?.[0]?.profileName || "";
    const twinC = cC.careerTwin?.[0]?.profileName || "";

    console.log("Resume A Career Twin Primary:", twinA);
    console.log("Resume B Career Twin Primary:", twinB);
    console.log("Resume C Career Twin Primary:", twinC);

    const diffTwins = twinA !== twinB;
    console.log("Career Twins differ dynamically between Frontend and AI Developer:", diffTwins);

    const hasReadinessData = cA.companyReadiness?.length > 0;
    console.log("Company readiness compiled successfully:", hasReadinessData);

    const pass = diffTwins && hasReadinessData;
    console.log(`\nCompany Intelligence Engine Status: ${pass ? "✅ PASSED" : "❌ FAILED"}`);
  } else {
    console.log("Validation Failed: Could not get complete results from Groq.");
  }
}

main();
