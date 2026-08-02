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

async function testGamification(resumeText: string, goal: string, label: string) {
  console.log(`\n==================================================`);
  console.log(`TESTING GAMIFICATION FOR: ${label} (Goal: ${goal})`);
  console.log(`==================================================`);

  const prompt = `
You are a senior AI SaaS Gamification Expert.
Review the candidate's target role and skills below. Generate personalized weekly challenges, career feed updates, and career mission sub-goals.

Target Role: ${goal}
Current Resume Skills: ${resumeText}

You must return valid raw JSON only. Follow the exact structure:
{
  "careerFeed": ["string"],
  "weeklyChallenges": [
    {
      "id": "string",
      "title": "string",
      "description": "string",
      "category": "string",
      "xpReward": number,
      "progress": number,
      "completed": boolean
    }
  ],
  "careerMission": {
    "missionName": "string",
    "targetDomain": "string",
    "progress": number,
    "subGoals": [
      {
        "title": "string",
        "completed": boolean
      }
    ]
  }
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
    console.error("Gamification evaluation failed:", err.message);
  }
}

async function main() {
  console.log("Starting Gamification Ecosystem Validation Test...");

  const gA = await testGamification(resumeA, "Frontend Developer", "Resume A");
  const gB = await testGamification(resumeB, "AI Engineer", "Resume B");

  console.log("\n==================================================");
  console.log("GAMIFICATION ECOSYSTEM VALIDATION SUMMARY:");
  console.log("==================================================");
  if (gA && gB) {
    const missionA = gA.careerMission?.missionName || "";
    const missionB = gB.careerMission?.missionName || "";

    console.log("Resume A Mission Name:", missionA);
    console.log("Resume B Mission Name:", missionB);

    const diffMissions = missionA !== missionB;
    console.log("Missions differ dynamically between Frontend and AI Developer:", diffMissions);

    const hasChallenges = gA.weeklyChallenges?.length > 0;
    console.log("Weekly challenges compiled successfully:", hasChallenges);

    const pass = diffMissions && hasChallenges;
    console.log(`\nGamification Ecosystem Engine Status: ${pass ? "✅ PASSED" : "❌ FAILED"}`);
  } else {
    console.log("Validation Failed: Could not get complete results from Groq.");
  }
}

main();
