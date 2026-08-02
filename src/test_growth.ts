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

async function testGenerateGrowthReport(resumeText: string, goal: string, label: string) {
  console.log(`\n==================================================`);
  console.log(`TESTING GROWTH INTELLIGENCE FOR: ${label} (Goal: ${goal})`);
  console.log(`==================================================`);

  const prompt = `
You are an expert AI Career Growth Coach and Technical Director.
Review the candidate's career data below and compile growth coaching insights, placement predictions, weekly summaries, domain percentiles, and priority actions list.

Target Role: ${goal}
Current Resume Skills: ${resumeText}

You must return valid raw JSON only. Follow the exact structure:
{
  "insights": {
    "scoreChangeReason": "string",
    "strengths": ["string"],
    "bottlenecks": ["string"]
  },
  "predictions": {
    "startupReadiness": number,
    "serviceReadiness": number,
    "productReadiness": number,
    "enterpriseReadiness": number,
    "tier1Readiness": number,
    "expectedReadiness": number,
    "estimatedDays": number
  },
  "weeklyReport": {
    "achievements": ["string"],
    "completedMilestones": ["string"],
    "improvedSkills": ["string"],
    "upcomingGoals": ["string"],
    "summaryText": "string"
  },
  "benchmarks": {
    "percentile": number,
    "avgScore": number,
    "top50Score": number,
    "top25Score": number,
    "top10Score": number
  },
  "nextActions": [
    {
      "priority": number,
      "action": "string",
      "impact": "string"
    }
  ],
  "competitiveAdvantage": ["string"]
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
    console.error("Growth report generation failed:", err.message);
  }
}

async function main() {
  console.log("Starting Growth Intelligence Engine Validation Test...");

  const gA = await testGenerateGrowthReport(resumeA, "Frontend Developer", "Resume A");
  const gB = await testGenerateGrowthReport(resumeB, "AI Engineer", "Resume B");
  const gC = await testGenerateGrowthReport(resumeC, "DevOps Engineer", "Resume C");

  console.log("\n==================================================");
  console.log("GROWTH INTELLIGENCE VALIDATION SUMMARY:");
  console.log("==================================================");
  if (gA && gB && gC) {
    const botA = gA.insights?.bottlenecks || [];
    const botB = gB.insights?.bottlenecks || [];
    const botC = gC.insights?.bottlenecks || [];

    console.log("Resume A Bottlenecks:", botA);
    console.log("Resume B Bottlenecks:", botB);
    console.log("Resume C Bottlenecks:", botC);

    const diffInsights = botA[0] !== botB[0];
    console.log("Growth Insights differ dynamically between profiles:", diffInsights);

    const isCloudSpecific = botC.some((b: string) => 
      b.toLowerCase().includes("aws") || b.toLowerCase().includes("docker") || b.toLowerCase().includes("kubernetes") || b.toLowerCase().includes("terraform") || b.toLowerCase().includes("ci/cd") || b.toLowerCase().includes("cloud") || b.toLowerCase().includes("linux") || b.toLowerCase().includes("security") || b.toLowerCase().includes("monitoring") || b.toLowerCase().includes("scripting") || b.toLowerCase().includes("automation") || b.toLowerCase().includes("prometheus") || b.toLowerCase().includes("grafana")
    );
    console.log("DevOps Resume has cloud/infrastructure specific bottlenecks:", isCloudSpecific);

    const pass = diffInsights && isCloudSpecific;
    console.log(`\nGrowth Intelligence Status: ${pass ? "✅ PASSED" : "❌ FAILED"}`);
  } else {
    console.log("Validation Failed: Could not get complete results from Groq.");
  }
}

main();
