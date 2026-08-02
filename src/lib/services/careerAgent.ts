import { db } from "@/db/client";
import { generateContent } from "@/lib/ai/groq";
import { buildCareerSnapshot } from "@/lib/services/careerSnapshot";

export async function getAgentOverview(userId: string, forceRefresh = false) {
  // 1. Check Database Cache (24-hour expiration)
  const cachedProfile = await db.careerAgentProfile.findUnique({
    where: { userId },
  });

  const cachedMemory = await db.careerMemory.findUnique({
    where: { userId },
  });

  const isCacheFresh =
    !forceRefresh &&
    cachedProfile &&
    cachedMemory &&
    Date.now() - new Date(cachedProfile.updatedAt).getTime() < 24 * 60 * 60 * 1000;

  if (isCacheFresh && cachedMemory.bottlenecks) {
    try {
      const parsedData = typeof cachedMemory.bottlenecks === "string"
        ? JSON.parse(cachedMemory.bottlenecks)
        : cachedMemory.bottlenecks;
      return parsedData;
    } catch (e) {
      console.log("[Career Agent Cache] Re-generating due to parse fallback");
    }
  }

  // 2. Build Compressed Context Snapshot
  const snapshot = await buildCareerSnapshot(userId);

  // 3. Prompt Groq using lightweight llama-3.1-8b-instant model
  const prompt = `
You are Pilot AI, personal career mentor for ${snapshot.userName}.
Candidate Context Snapshot:
- Target Role: ${snapshot.targetRole}
- Readiness Score: ${snapshot.readinessScore}%
- Resume Score: ${snapshot.resumeScore}%
- Top Skills: ${snapshot.topSkills.join(", ")}
- Weak Areas: ${snapshot.weakAreas.join(", ")}
- Mock Interview Avg: ${snapshot.avgInterviewScore}%
- Portfolio Audit Avg: ${snapshot.avgPortfolioScore}%
- Dream Companies: ${snapshot.dreamCompanies.join(", ")}

Instructions:
Evaluate candidate performance and generate valid raw JSON strictly adhering to the schema below:
1. "dailyCheckIn": Object with "greeting", "progressSummary", "focusArea", "recommendedTask", "estimatedGain", "motivationQuote".
2. "careerHealthBreakdown": Object with "healthScore" (number 0-100), "consistency", "prepScore", "skillGrowth", "projectActivity".
3. "decisionEngineTasks": Array of 3 objects: "id", "taskName", "category", "impactGain" (number), "reason", "status" ("PENDING").
4. "opportunityDetector": Array of objects: "title", "description", "expectedGain".
5. "riskDetector": Array of objects: "riskName", "level", "description", "actionRequired".
6. "autonomousInsights": Array of strings ("What's New Since Your Last Visit").
7. "dreamCompanyStrategy": Object with "companyName", "currentReadiness", "targetReadiness" (90), "stepsToReachTarget" (array of strings).
8. "weeklyReview": Object with "weeklyWins" (array), "weaknesses" (array), "progressSummary", "topPriorities" (array).
9. "monthlyReview": Object with "growthSummary", "skillGains" (array), "roadmapProgress", "forecastChanges".
10. "whatIfScenarios": Array of objects: "action", "expectedGrowth", "salaryImpact", "readinessImpact".

JSON Response Schema (Strictly follow this structure):
{
  "dailyCheckIn": {
    "greeting": "string",
    "progressSummary": "string",
    "focusArea": "string",
    "recommendedTask": "string",
    "estimatedGain": "string",
    "motivationQuote": "string"
  },
  "careerHealthBreakdown": {
    "healthScore": number,
    "consistency": number,
    "prepScore": number,
    "skillGrowth": number,
    "projectActivity": number
  },
  "decisionEngineTasks": [
    {
      "id": "string",
      "taskName": "string",
      "category": "string",
      "impactGain": number,
      "reason": "string",
      "status": "string"
    }
  ],
  "opportunityDetector": [
    {
      "title": "string",
      "description": "string",
      "expectedGain": "string"
    }
  ],
  "riskDetector": [
    {
      "riskName": "string",
      "level": "string",
      "description": "string",
      "actionRequired": "string"
    }
  ],
  "autonomousInsights": ["string"],
  "dreamCompanyStrategy": {
    "companyName": "string",
    "currentReadiness": number,
    "targetReadiness": number,
    "stepsToReachTarget": ["string"]
  },
  "weeklyReview": {
    "weeklyWins": ["string"],
    "weaknesses": ["string"],
    "progressSummary": "string",
    "topPriorities": ["string"]
  },
  "monthlyReview": {
    "growthSummary": "string",
    "skillGains": ["string"],
    "roadmapProgress": "string",
    "forecastChanges": "string"
  },
  "whatIfScenarios": [
    {
      "action": "string",
      "expectedGrowth": "string",
      "salaryImpact": "string",
      "readinessImpact": "string"
    }
  ]
}
`;

  const responseText = await generateContent(prompt, {
    jsonMode: true,
    model: "llama-3.1-8b-instant",
    userId,
    moduleName: "CareerAgent",
  });

  let cleanJson = responseText.trim();
  if (cleanJson.startsWith("```")) {
    cleanJson = cleanJson
      .replace(/^```json\s*/i, "")
      .replace(/```$/, "")
      .trim();
  }

  let result: any;
  try {
    result = JSON.parse(cleanJson);
  } catch (err) {
    console.error("[Career Agent Service] JSON parsing failed. Response was:", cleanJson);
    throw new Error("Failed to compile career agent parameters. Please try again.");
  }

  // 4. Save to Database Cache
  await db.careerAgentProfile.upsert({
    where: { userId },
    update: { careerHealthScore: Math.round(Number(result.careerHealthBreakdown?.healthScore) || 85) },
    create: { userId, careerHealthScore: Math.round(Number(result.careerHealthBreakdown?.healthScore) || 85) },
  });

  await db.careerMemory.upsert({
    where: { userId },
    update: {
      preferredDomain: snapshot.targetRole,
      dreamCompanies: snapshot.dreamCompanies,
      keyStrengths: snapshot.topSkills,
      bottlenecks: JSON.stringify(result),
    },
    create: {
      userId,
      preferredDomain: snapshot.targetRole,
      dreamCompanies: snapshot.dreamCompanies,
      keyStrengths: snapshot.topSkills,
      bottlenecks: JSON.stringify(result),
    },
  });

  return result;
}

export async function chatWithAgent(userId: string, userMessage: string, chatHistory: any[] = []) {
  const snapshot = await buildCareerSnapshot(userId);

  const contextPrompt = `
You are Pilot AI, a Senior AI Career Mentor and Placement Coach.
You are guiding ${snapshot.userName}.
Candidate Snapshot:
- Target Role: ${snapshot.targetRole}
- Overall Readiness: ${snapshot.readinessScore}%
- Resume Score: ${snapshot.resumeScore}%
- Top Skills: ${snapshot.topSkills.join(", ")}
- Weak Areas: ${snapshot.weakAreas.join(", ")}

User Inquiry: "${userMessage}"

Respond directly, concisely, and encouragingly in clean GitHub-style Markdown.
`;

  const reply = await generateContent(contextPrompt, {
    jsonMode: false,
    model: "llama-3.1-8b-instant",
    userId,
    moduleName: "AgentChat",
  });

  return reply;
}

export async function simulateWhatIf(userId: string, hypotheticalAction: string) {
  const prompt = `
You are Pilot AI decision simulator.
Calculate expected impacts if candidate executes hypothetical action: "${hypotheticalAction}"

Return valid raw JSON:
{
  "action": "${hypotheticalAction}",
  "readinessGain": "+3.5%",
  "salaryImpact": "₹1.5L - ₹3L increase",
  "targetCompanyImpact": "Google Match +4%, Amazon Match +6%",
  "explanation": "Concise breakdown."
}
`;

  const responseText = await generateContent(prompt, {
    jsonMode: true,
    model: "llama-3.1-8b-instant",
    userId,
    moduleName: "WhatIfSimulator",
  });

  let cleanJson = responseText.trim();
  if (cleanJson.startsWith("```")) {
    cleanJson = cleanJson
      .replace(/^```json\s*/i, "")
      .replace(/```$/, "")
      .trim();
  }

  let result: any;
  try {
    result = JSON.parse(cleanJson);
  } catch (err) {
    console.error("[WhatIf Simulator] JSON parsing failed. Response was:", cleanJson);
    throw new Error("Failed to execute What-If simulation. Please try again.");
  }

  return result;
}
