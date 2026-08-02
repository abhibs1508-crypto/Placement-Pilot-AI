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

async function testCareerAgent(resumeText: string, goal: string, label: string) {
  console.log(`\n==================================================`);
  console.log(`TESTING CAREER AGENT FOR: ${label} (Goal: ${goal})`);
  console.log(`==================================================`);

  const prompt = `
You are Pilot AI, a Proactive AI Career Agent.
Given the candidate's target role and skills below, generate a daily check-in summary, recommended priority task, risk evaluations, and what-if simulation.

Target Role: ${goal}
Current Resume Skills: ${resumeText}

You must return valid raw JSON only. Follow the exact structure:
{
  "dailyCheckIn": {
    "greeting": "string",
    "progressSummary": "string",
    "focusArea": "string",
    "recommendedTask": "string",
    "estimatedGain": "string"
  },
  "careerHealthBreakdown": {
    "healthScore": number
  },
  "decisionEngineTasks": [
    {
      "taskName": "string",
      "impactGain": number,
      "reason": "string"
    }
  ],
  "whatIfScenarios": [
    {
      "action": "string",
      "expectedGrowth": "string"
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
    console.error("Career agent evaluation failed:", err.message);
  }
}

async function main() {
  console.log("Starting AI Career Agent Validation Test...");

  const aA = await testCareerAgent(resumeA, "Frontend Developer", "Resume A");
  const aB = await testCareerAgent(resumeB, "AI Engineer", "Resume B");

  console.log("\n==================================================");
  console.log("AI CAREER AGENT VALIDATION SUMMARY:");
  console.log("==================================================");
  if (aA && aB) {
    const taskA = aA.dailyCheckIn?.recommendedTask || "";
    const taskB = aB.dailyCheckIn?.recommendedTask || "";

    console.log("Resume A Recommended Task:", taskA);
    console.log("Resume B Recommended Task:", taskB);

    const diffTasks = taskA !== taskB;
    console.log("Recommended tasks differ dynamically between Frontend and AI Developer:", diffTasks);

    const hasHealthData = aA.careerHealthBreakdown?.healthScore > 0;
    console.log("Career health score computed successfully:", hasHealthData);

    const pass = diffTasks && hasHealthData;
    console.log(`\nAI Career Agent Engine Status: ${pass ? "✅ PASSED" : "❌ FAILED"}`);
  } else {
    console.log("Validation Failed: Could not get complete results from Groq.");
  }
}

main();
