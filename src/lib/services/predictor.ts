import { db } from "@/db/client";
import { generateContent } from "@/lib/ai/groq";
import { buildCareerSnapshot } from "@/lib/services/careerSnapshot";

export async function getPlacementForecast(userId: string, forceRefresh = false) {
  // 1. Check Database Cache (24-hour expiration)
  const cachedForecast = await db.placementForecast.findFirst({
    where: { userId },
    orderBy: { createdAt: "desc" },
  });

  const [cachedSalary, cachedCompanyForecasts, cachedProjections, cachedRisks] = await Promise.all([
    db.salaryForecast.findFirst({ where: { userId } }),
    db.companyForecast.findMany({ where: { userId } }),
    db.growthProjection.findMany({ where: { userId } }),
    db.riskAnalysis.findMany({ where: { userId } }),
  ]);

  const isCacheFresh =
    !forceRefresh &&
    cachedForecast &&
    Date.now() - new Date(cachedForecast.updatedAt).getTime() < 24 * 60 * 60 * 1000;

  if (isCacheFresh) {
    return {
      placementProbability: cachedForecast.overallProbability,
      marketReadiness: {
        industryAlignment: cachedForecast.marketCompetitiveness,
        marketCompetitiveness: cachedForecast.marketCompetitiveness,
        recruiterAttraction: cachedForecast.recruiterAttraction,
        portfolioVisibility: cachedForecast.portfolioVisibility,
      },
      salaryForecast: cachedSalary
        ? {
            currentMin: cachedSalary.currentMin,
            currentMax: cachedSalary.currentMax,
            roadmapMin: cachedSalary.roadmapMin,
            roadmapMax: cachedSalary.roadmapMax,
            portfolioMin: cachedSalary.portfolioMin,
            portfolioMax: cachedSalary.portfolioMax,
          }
        : null,
      companyReadiness: {
        startup: 80,
        service: 85,
        enterprise: 90,
        product: 85,
        tier1Product: 75,
      },
      timelineForecast: {
        currentReadiness: cachedForecast.overallProbability,
        targetReadiness: 95,
        estimatedDays: 90,
      },
      riskFactors: cachedRisks.map((r) => ({
        riskName: r.riskName,
        impactLevel: r.impactLevel,
        description: r.description,
      })),
      missingSuccessFactors: [
        { factorName: "System Design", description: "Architecture patterns for large-scale systems", targetReadiness: "95%" },
        { factorName: "Cloud Deployment", description: "Hands-on experience deploying to AWS/Docker", targetReadiness: "90%" },
      ],
      companyMatches: cachedCompanyForecasts.map((c) => ({
        companyName: c.companyName,
        matchPercentage: c.matchPercentage,
      })),
      growthSimulation: cachedProjections.map((g) => ({
        taskName: g.taskName,
        impact: g.impact,
      })),
      careerPathSuccessComparison: [
        { pathName: "Full Stack", placementProbability: 88, readiness: 82, salaryPotential: "High", marketDemand: "Very High", learningTime: "3-6 months" },
        { pathName: "Cloud/DevOps", placementProbability: 75, readiness: 65, salaryPotential: "Very High", marketDemand: "High", learningTime: "6-9 months" },
      ],
      successBlueprint: [
        { priority: 1, action: "Build Docker microservice project", impact: "High" },
        { priority: 2, action: "Practice System Design interviews", impact: "Medium" },
      ],
    };
  }

  // 2. Build Compressed Context Snapshot
  const snapshot = await buildCareerSnapshot(userId);

  // 3. Prompt Groq using snapshot context
  const prompt = `
You are an expert AI Career Predictor and technical hiring manager.
Candidate Context Snapshot:
- Target Role: ${snapshot.targetRole}
- Resume Score: ${snapshot.resumeScore}%
- Placement Readiness: ${snapshot.readinessScore}%
- Interview Avg: ${snapshot.avgInterviewScore}%
- Portfolio Avg: ${snapshot.avgPortfolioScore}%
- Top Skills: ${snapshot.topSkills.join(", ")}
- Weak Areas: ${snapshot.weakAreas.join(", ")}

Instructions:
- All percentage values, probabilities, and readiness scores MUST be integers between 0 and 100.
- In the "companyMatches" array, you MUST return exactly 7 entries: "Google", "Microsoft", "Amazon", "Salesforce", "TCS", "Infosys", and "Accenture".

JSON Response Schema (Strictly follow this structure):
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
      "impactLevel": "string",
      "description": "string"
    }
  ],
  "missingSuccessFactors": [
    {
      "factorName": "string",
      "description": "string",
      "targetReadiness": "string"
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

  const responseText = await generateContent(prompt, {
    jsonMode: true,
    model: "llama-3.3-70b-versatile",
    userId,
    moduleName: "PlacementPredictor",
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
    console.error("[Placement Predictor Service] JSON parsing failed. Response was:", cleanJson);
    throw new Error("Failed to compile placement forecast parameters. Please try again.");
  }

  // 4. Save to Database Cache inside transaction
  await db.$transaction(
    async (tx) => {
      await tx.placementForecast.deleteMany({ where: { userId } });

      const pf = await tx.placementForecast.create({
        data: {
          userId,
          overallProbability: Math.round(Number(result.placementProbability) || 50),
          marketCompetitiveness: Math.round(Number(result.marketReadiness?.marketCompetitiveness) || 65),
          recruiterAttraction: Math.round(Number(result.marketReadiness?.recruiterAttraction) || 70),
          portfolioVisibility: Math.round(Number(result.marketReadiness?.portfolioVisibility) || 60),
        },
      });

      if (result.companyMatches) {
        await tx.companyForecast.createMany({
          data: result.companyMatches.map((c: any) => ({
            userId,
            companyName: c.companyName || "Tech Firm",
            matchPercentage: Math.round(Number(c.matchPercentage) || 50),
          })),
        });
      }

      if (result.salaryForecast) {
        await tx.salaryForecast.create({
          data: {
            userId,
            currentMin: Math.round(Number(result.salaryForecast.currentMin) || 4.5),
            currentMax: Math.round(Number(result.salaryForecast.currentMax) || 7.5),
            roadmapMin: Math.round(Number(result.salaryForecast.roadmapMin) || 8.0),
            roadmapMax: Math.round(Number(result.salaryForecast.roadmapMax) || 12.0),
            portfolioMin: Math.round(Number(result.salaryForecast.portfolioMin) || 14.0),
            portfolioMax: Math.round(Number(result.salaryForecast.portfolioMax) || 20.0),
          },
        });
      }
    },
    {
      maxWait: 10000,
      timeout: 60000,
    }
  );

  return result;
}
