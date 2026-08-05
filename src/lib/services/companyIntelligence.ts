import { db } from "@/db/client";
import { generateContent } from "@/lib/ai/groq";
import { buildCareerSnapshot } from "@/lib/services/careerSnapshot";

export async function getCompanyIntelligence(userId: string, forceRefresh = false) {
  // 1. Check Database Cache (24-hour expiration)
  const cachedReadiness = await db.companyReadiness.findFirst({
    where: { userId },
    orderBy: { createdAt: "desc" },
  });

  const isCacheFresh =
    !forceRefresh &&
    cachedReadiness &&
    Date.now() - new Date(cachedReadiness.updatedAt).getTime() < 24 * 60 * 60 * 1000;

  if (isCacheFresh && cachedReadiness.requiredSkills) {
    try {
      const parsedData = typeof cachedReadiness.requiredSkills === "string"
        ? JSON.parse(cachedReadiness.requiredSkills)
        : cachedReadiness.requiredSkills;
      return parsedData;
    } catch (e) {
      console.log("[Company Intelligence Cache] Re-generating due to parse fallback");
    }
  }

  // 2. Build Compressed Context Snapshot
  const snapshot = await buildCareerSnapshot(userId);

  // 3. Prompt Groq with snapshot context
  const prompt = `
You are a senior AI Career Coach and tech hiring consultant.
Candidate Context Snapshot:
- Target Role: ${snapshot.targetRole}
- Placement Readiness: ${snapshot.readinessScore}%
- Resume Score: ${snapshot.resumeScore}%
- Top Skills: ${snapshot.topSkills.join(", ")}
- Weak Areas: ${snapshot.weakAreas.join(", ")}

Instructions:
Evaluate candidate readiness against top tech recruiters (Google, Microsoft, Amazon, Adobe, Salesforce, Oracle, Meta, TCS, Infosys, Accenture).

Return valid raw JSON strictly adhering to the JSON schema below:
1. "companyReadiness": Array of objects for Google, Microsoft, Amazon, Adobe, Salesforce, Oracle, Meta, TCS, Infosys, Accenture. Each object has: "companyName", "readinessScore" (integer 0-100), "targetRole", "tier", "requiredSkills" (array of strings), "missingSkills" (array of strings).
2. "companyGapAnalysis": Array of objects for Google, Microsoft, Amazon, TCS. Each has: "companyName", "missingSkills", "missingProjects", "missingPrep", "missingExperience".
3. "companyKnowledgeHub": Array of objects for Google, Microsoft, Amazon, Salesforce, Infosys, TCS. Each has: "companyName", "overview", "roleTypes" (array), "interviewRounds" (array), "typicalDifficulty", "frequentlyAskedQuestions" (array), "preparationStrategy", "expectedTopics" (array).
4. "careerTwin": Array of objects for profile similarity breakdown (must sum to 100). Each has: "profileName", "percentage" (number).
5. "successStories": Array of strings.
6. "readinessProgressionForecast": Array of objects: "milestone", "readiness" (number).
7. "companyProjectRecommendations": Array of objects: "companyName", "projects" (array).
8. "viralCards": Object with share text for: "linkedin", "twitter", "whatsapp".
9. "gamification": Array of objects: "badgeName", "description", "achieved" (boolean).

JSON Response Schema (Strictly follow this structure):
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
  "companyKnowledgeHub": [
    {
      "companyName": "string",
      "overview": "string",
      "roleTypes": ["string"],
      "interviewRounds": ["string"],
      "typicalDifficulty": "string",
      "frequentlyAskedQuestions": ["string"],
      "preparationStrategy": "string",
      "expectedTopics": ["string"]
    }
  ],
  "careerTwin": [
    {
      "profileName": "string",
      "percentage": number
    }
  ],
  "successStories": ["string"],
  "readinessProgressionForecast": [
    {
      "milestone": "string",
      "readiness": number
    }
  ],
  "companyProjectRecommendations": [
    {
      "companyName": "string",
      "projects": ["string"]
    }
  ],
  "viralCards": {
    "linkedin": "string",
    "twitter": "string",
    "whatsapp": "string"
  },
  "gamification": [
    {
      "badgeName": "string",
      "description": "string",
      "achieved": boolean
    }
  ]
}
`;

  const responseText = await generateContent(prompt, {
    jsonMode: true,
    model: "llama-3.3-70b-versatile",
    userId,
    moduleName: "CompanyIntelligence",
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
    console.error("[Company Intelligence Service] JSON parsing failed. Response was:", cleanJson);
    throw new Error("Failed to compile company intelligence parameters. Please try again.");
  }

  // 4. Save to Database Cache
  if (result.companyReadiness?.[0]) {
    const firstComp = result.companyReadiness[0];
    await db.companyReadiness.upsert({
      where: { id: cachedReadiness?.id || "temp-id-for-create" },
      update: {
        readinessScore: Math.round(Number(firstComp.readinessScore) || 50),
        requiredSkills: JSON.stringify(result),
        missingSkills: firstComp.missingSkills || [],
      },
      create: {
        userId,
        companyName: firstComp.companyName || "Google",
        readinessScore: Math.round(Number(firstComp.readinessScore) || 50),
        requiredSkills: JSON.stringify(result),
        missingSkills: firstComp.missingSkills || [],
      },
    });
  }

  return result;
}

export async function simulateDreamCompany(userId: string, companyName: string) {
  const snapshot = await buildCareerSnapshot(userId);

  const prompt = `
You are a senior technical hiring partner at ${companyName}.
Generate personalized dream company roadmap for ${companyName}.
Candidate Snapshot: Skills: ${snapshot.topSkills.join(", ")}, Readiness: ${snapshot.readinessScore}%

Return valid raw JSON only:
{
  "companyName": "${companyName}",
  "targetRole": "${companyName} Engineer",
  "currentReadinessScore": ${snapshot.readinessScore},
  "targetReadinessScore": 90,
  "estimatedDays": 90,
  "missingSkills": ["string"],
  "missingProjects": ["string"],
  "roadmapPathName": "string",
  "milestones": [
    {
      "title": "string",
      "description": "string",
      "estimatedDays": number,
      "keySkills": ["string"]
    }
  ],
  "actions": [
    {
      "priority": number,
      "action": "string",
      "impact": "string"
    }
  ]
}
`;

  const responseText = await generateContent(prompt, {
    jsonMode: true,
    model: "llama-3.3-70b-versatile",
    userId,
    moduleName: "DreamCompanySimulator",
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
    console.error("[Dream Company Simulation] JSON parsing failed. Response was:", cleanJson);
    throw new Error("Failed to simulate dream company roadmap. Please try again.");
  }

  // Save Dream Company in DB transaction
  const dream = await db.$transaction(
    async (tx) => {
      await tx.dreamCompany.deleteMany({ where: { userId, companyName } });
      const d = await tx.dreamCompany.create({
        data: {
          userId,
          companyName,
          targetRole: result.targetRole || `${companyName} Engineer`,
          readinessScore: Math.round(Number(result.currentReadinessScore) || 50),
          estimatedDays: Math.round(Number(result.estimatedDays) || 60),
          status: "TARGETING",
        },
      });
      return d;
    },
    {
      maxWait: 10000,
      timeout: 60000,
    }
  );

  return { dream, result };
}

export async function compareCompanies(userId: string, companyA: string, companyB: string) {
  const prompt = `
Perform direct battle comparison: ${companyA} vs ${companyB}.
Return valid raw JSON:
{
  "companyA": "${companyA}",
  "companyB": "${companyB}",
  "comparison": {
    "readiness": { "companyA": 75, "companyB": 65 },
    "salaryPotential": { "companyA": "₹18L - ₹28L", "companyB": "₹14L - ₹22L" },
    "difficulty": { "companyA": "Hard", "companyB": "Medium" },
    "roadmapDays": { "companyA": 90, "companyB": 60 },
    "skillRequirements": { "companyA": ["System Design"], "companyB": ["OOP"] }
  },
  "verdict": "Concise side-by-side advice."
}
`;

  const responseText = await generateContent(prompt, {
    jsonMode: true,
    model: "llama-3.1-8b-instant",
    userId,
    moduleName: "CompanyBattle",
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
    console.error("[Company Battle Comparison] JSON parsing failed. Response was:", cleanJson);
    throw new Error("Failed to execute company battle comparison. Please try again.");
  }

  return result;
}
