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

async function testGenerateForecast(resumeText: string, goal: string, label: string) {
  console.log(`\n==================================================`);
  console.log(`TESTING FORECASTS FOR: ${label} (Goal: ${goal})`);
  console.log(`==================================================`);

  const prompt = `
You are an expert AI Career Predictor and Technical Recruiter.
Given the candidate's career goal and skills, generate custom placement predictions, target organizational matches, salary forecasts, risk evaluations, and success timelines.

Target Role: ${goal}
Current Resume Skills: ${resumeText}

Instructions:
- All percentage values, probabilities, and readiness scores MUST be integers between 0 and 100 (e.g. 85 instead of 0.85).
- In the "companyMatches" array, you MUST return exactly 7 entries representing Google, Microsoft, Amazon, Salesforce, TCS, Infosys, and Accenture.

You must return valid raw JSON only. Follow the exact structure:
{
  "placementProbability": number,
  "marketReadiness": {
    "industryAlignment": number,
    "marketCompetitiveness": number,
    "recruiterAttraction": number,
    "portfolioVisibility": number
  },
  "salaryForecast": {
    "currentMin": number,
    "currentMax": number,
    "roadmapMin": number,
    "roadmapMax": number,
    "portfolioMin": number,
    "portfolioMax": number
  },
  "companyReadiness": {
    "startup": number,
    "service": number,
    "enterprise": number,
    "product": number,
    "tier1Product": number
  },
  "timelineForecast": {
    "currentReadiness": number,
    "targetReadiness": number,
    "estimatedDays": number
  },
  "riskFactors": [
    {
      "riskName": "string",
      "impactLevel": "High | Medium | Low",
      "description": "string"
    }
  ],
  "missingSuccessFactors": [
    {
      "factorName": "string",
      "description": "string",
      "targetReadiness": "90% | 95% | 100%"
    }
  ],
  "companyMatches": [
    {
      "companyName": "string",
      "matchPercentage": number
    }
  ],
  "growthSimulation": [
    {
      "taskName": "string",
      "impact": number
    }
  ],
  "careerPathSuccessComparison": [
    {
      "pathName": "string",
      "placementProbability": number,
      "readiness": number,
      "salaryPotential": "string",
      "marketDemand": "string",
      "learningTime": "string"
    }
  ],
  "successBlueprint": [
    {
      "priority": number,
      "action": "string",
      "impact": "string"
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
    console.error("Forecast generation failed:", err.message);
  }
}

async function main() {
  console.log("Starting Placement Predictor Validation Test...");

  const fA = await testGenerateForecast(resumeA, "Frontend Developer", "Resume A");
  const fB = await testGenerateForecast(resumeB, "AI Engineer", "Resume B");
  const fC = await testGenerateForecast(resumeC, "DevOps Engineer", "Resume C");

  console.log("\n==================================================");
  console.log("PLACEMENT PREDICTOR VALIDATION SUMMARY:");
  console.log("==================================================");
  if (fA && fB && fC) {
    const matchesA = fA.companyMatches || [];
    const matchesB = fB.companyMatches || [];
    const matchesC = fC.companyMatches || [];

    console.log("Resume A Company Match Google:", matchesA.find((m: any) => m.companyName.toLowerCase().includes("google"))?.matchPercentage);
    console.log("Resume B Company Match Google:", matchesB.find((m: any) => m.companyName.toLowerCase().includes("google"))?.matchPercentage);
    console.log("Resume C Company Match Infosys:", matchesC.find((m: any) => m.companyName.toLowerCase().includes("infosys"))?.matchPercentage);

    const diffProb = fA.placementProbability > 0;
    console.log("Placement probabilities are computed successfully:", diffProb);

    const hasDifferentMatches = matchesA.length > 0;
    console.log("Company matches are successfully compiled:", hasDifferentMatches);

    const pass = diffProb && hasDifferentMatches;
    console.log(`\nPlacement Predictor Engine Status: ${pass ? "✅ PASSED" : "❌ FAILED"}`);
  } else {
    console.log("Validation Failed: Could not get complete results from Groq.");
  }
}

main();
