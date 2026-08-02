import { db } from "@/db/client";
import { generateContent } from "@/lib/ai/groq";
import { logActivity } from "./activity";

export async function getUserPlacementReadiness(userId: string, resumeId: string) {
  try {
    return await db.placementReadiness.findFirst({
      where: { userId, resumeId },
      orderBy: { createdAt: "desc" },
    });
  } catch (error) {
    console.error("[Readiness Service Error] Query failed:", error);
    return null;
  }
}

interface ReadinessJsonResult {
  overallReadiness: number;
  technicalReadiness: number;
  projectReadiness: number;
  communicationReadiness: number;
  industryReadiness: number;
  tier1Readiness: number;
  tier2Readiness: number;
  startupReadiness: number;
  serviceReadiness: number;
  missingSkills: string[];
  missingTopics: string[];
  recommendedProjects: string[];
  roadmap30Days: string[];
  roadmap60Days: string[];
  roadmap90Days: string[];
  recommendations: string[];
}

export async function generatePlacementReadiness(userId: string, resumeId: string) {
  // 1. Fetch all candidate context data in parallel
  const [resume, user, profile, careerRecommendations, jobMatches] = await Promise.all([
    db.resume.findUnique({
      where: { id: resumeId },
      include: { analysis: true },
    }),
    db.user.findUnique({
      where: { id: userId },
    }),
    db.profile.findUnique({
      where: { userId },
      include: { skills: { include: { skill: true } } },
    }),
    db.careerRecommendation.findMany({
      where: { resumeId },
    }),
    db.jobMatch.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take: 10,
    }),
  ]);

  if (!resume || resume.userId !== userId) {
    throw new Error("Resume document not found or unauthorized access.");
  }

  if (!resume.resumeText || resume.resumeText.trim().length === 0) {
    throw new Error("The selected resume has no extracted plain text to analyze.");
  }

  const analysis = resume.analysis;
  if (!analysis) {
    throw new Error("The selected resume has not been analyzed yet. Please analyze your resume first.");
  }

  // 2. Build Groq AI Prompt
  const skillsList = profile?.skills?.map((s) => s.skill.name) || [];
  const prompt = `
You are an expert AI Career Architect, University Placement Director, and Tech Talent Analyst.
Analyze the candidate's complete profile and career intelligence data to calculate a highly personalized and dynamic Placement Readiness report.

Candidate Profile:
- Name: ${user?.name || "Candidate"}
- Target Career Role: ${profile?.targetRole || "Not specified"}
- College: ${profile?.collegeName || "Not specified"}, Degree: ${profile?.degree || "Not specified"}, Stream: ${profile?.stream || "Not specified"}
- CGPA: ${profile?.cgpa || "Not specified"}
- Target Role: ${profile?.targetRole || "Not specified"}
- Skills Inventory: ${JSON.stringify(skillsList)}

Active Resume Text:
"""
${resume.resumeText}
"""

Resume Analysis:
- ATS Score: ${analysis.atsScore}, Skill Score: ${analysis.skillScore}, Grammar Score: ${analysis.grammarScore}, Overall Score: ${analysis.overallScore}
- Strengths: ${JSON.stringify(analysis.strengths)}
- Weaknesses: ${JSON.stringify(analysis.weaknesses)}

Career Domain Recommendations:
${JSON.stringify(careerRecommendations.map(c => ({ domain: c.domain, readinessScore: c.readinessScore, strengths: c.strengths, missingSkills: c.missingSkills })))}

Previous Job Matching Records:
${JSON.stringify(jobMatches.map(m => ({ jobTitle: m.jobTitle, matchPercentage: m.matchPercentage })))}

Evaluate and compute the following metrics dynamically (No mock values or static placeholders allowed! Return scores reflecting the actual strength of the profile. If they lack key skills or projects, reflect that critically in lower scores):
1. overallReadiness (0-100): Weighted average of overall placement readiness.
2. technicalReadiness (0-100): Mastery of technical topics, languages, and frameworks.
3. projectReadiness (0-100): Volume, scale, and complexity of projects.
4. communicationReadiness (0-100): Sentence structures, resume grammar, professional articulation.
5. industryReadiness (0-100): Tooling (Git, Docker, CI/CD) and workflow alignments.
6. Company Tier Readiness:
   - tier1Readiness (0-100): Match for top-tier product giants (high bar for DSA, System Design, Scale).
   - tier2Readiness (0-100): Match for mid-tier product companies.
   - startupReadiness (0-100): Match for fast-paced startups (valuing full-stack, speed, quick delivery).
   - serviceReadiness (0-100): Match for large service-based consulting firms.
7. missingSkills: Array of specific technologies, libraries, or tools not found in the profile but required for the target career path.
8. missingTopics: Array of engineering concepts, methodologies, or computer science fundamentals (e.g. System Design, DSA, Operating Systems) that need revision.
9. recommendedProjects: Array of concrete project ideas (at least 3) they should build to fill gaps (e.g. "Build a microservice backend using NestJS", "Add Prometheus/Grafana monitoring to Project X").
10. AI Roadmap: Actionable career learning roadmap:
    - roadmap30Days: Concrete items to learn/implement in the next 30 days.
    - roadmap60Days: Items for the next 60 days.
    - roadmap90Days: Items for the next 90 days.
11. recommendations: General career advice and interview strategies.

You must return valid raw JSON only. Follow the exact keys listed in the JSON structure below. No markdown wrappers, no backticks, no markdown code blocks, and no extra text.

JSON Response Schema (Strictly follow this structure):
{
  "overallReadiness": number,
  "technicalReadiness": number,
  "projectReadiness": number,
  "communicationReadiness": number,
  "industryReadiness": number,
  "tier1Readiness": number,
  "tier2Readiness": number,
  "startupReadiness": number,
  "serviceReadiness": number,
  "missingSkills": string[],
  "missingTopics": string[],
  "recommendedProjects": string[],
  "roadmap30Days": string[],
  "roadmap60Days": string[],
  "roadmap90Days": string[],
  "recommendations": string[]
}
`;

  // 3. Call Groq
  const responseText = await generateContent(prompt, true);

  // 4. Clean and parse JSON response
  let cleanJson = responseText.trim();
  if (cleanJson.startsWith("```")) {
    cleanJson = cleanJson
      .replace(/^```json\s*/i, "")
      .replace(/```$/, "")
      .trim();
  }

  let parsedResult: ReadinessJsonResult;
  try {
    parsedResult = JSON.parse(cleanJson);
  } catch (parseErr) {
    console.error("[Readiness Service] JSON parsing failed. Clean response was:", cleanJson);
    throw new Error("Groq readiness response is not valid JSON. Please try again.");
  }

  // 5. Strict validation (No hardcoded mock values or fallbacks)
  const validateScore = (val: any, fieldName: string) => {
    if (val === undefined || val === null) {
      throw new Error(`Missing score field: ${fieldName}`);
    }
    const num = Number(val);
    if (isNaN(num)) {
      throw new Error(`Invalid score value for ${fieldName}: ${val}`);
    }
    return Math.min(Math.max(Math.round(num), 0), 100);
  };

  const validateArray = (arr: any, fieldName: string) => {
    if (!Array.isArray(arr)) {
      throw new Error(`Expected array for field: ${fieldName}`);
    }
    const filtered = arr.map((item) => String(item).trim()).filter((item) => item.length > 0);
    if (filtered.length === 0 && fieldName !== "missingSkills" && fieldName !== "missingTopics") {
      throw new Error(`Field ${fieldName} must contain at least one non-empty AI observation.`);
    }
    return filtered;
  };

  const validatedResult: ReadinessJsonResult = {
    overallReadiness: validateScore(parsedResult.overallReadiness, "overallReadiness"),
    technicalReadiness: validateScore(parsedResult.technicalReadiness, "technicalReadiness"),
    projectReadiness: validateScore(parsedResult.projectReadiness, "projectReadiness"),
    communicationReadiness: validateScore(parsedResult.communicationReadiness, "communicationReadiness"),
    industryReadiness: validateScore(parsedResult.industryReadiness, "industryReadiness"),
    tier1Readiness: validateScore(parsedResult.tier1Readiness, "tier1Readiness"),
    tier2Readiness: validateScore(parsedResult.tier2Readiness, "tier2Readiness"),
    startupReadiness: validateScore(parsedResult.startupReadiness, "startupReadiness"),
    serviceReadiness: validateScore(parsedResult.serviceReadiness, "serviceReadiness"),
    missingSkills: validateArray(parsedResult.missingSkills, "missingSkills"),
    missingTopics: validateArray(parsedResult.missingTopics, "missingTopics"),
    recommendedProjects: validateArray(parsedResult.recommendedProjects, "recommendedProjects"),
    roadmap30Days: validateArray(parsedResult.roadmap30Days, "roadmap30Days"),
    roadmap60Days: validateArray(parsedResult.roadmap60Days, "roadmap60Days"),
    roadmap90Days: validateArray(parsedResult.roadmap90Days, "roadmap90Days"),
    recommendations: validateArray(parsedResult.recommendations, "recommendations"),
  };

  // 6. Delete old readiness reports for this specific resume to overwrite
  await db.placementReadiness.deleteMany({
    where: { userId, resumeId },
  });

  // 7. Save to Database
  const readinessReport = await db.placementReadiness.create({
    data: {
      userId,
      resumeId,
      overallReadiness: validatedResult.overallReadiness,
      technicalReadiness: validatedResult.technicalReadiness,
      projectReadiness: validatedResult.projectReadiness,
      communicationReadiness: validatedResult.communicationReadiness,
      industryReadiness: validatedResult.industryReadiness,
      tier1Readiness: validatedResult.tier1Readiness,
      tier2Readiness: validatedResult.tier2Readiness,
      startupReadiness: validatedResult.startupReadiness,
      serviceReadiness: validatedResult.serviceReadiness,
      missingSkills: validatedResult.missingSkills,
      missingTopics: validatedResult.missingTopics,
      recommendedProjects: validatedResult.recommendedProjects,
      roadmap30Days: validatedResult.roadmap30Days,
      roadmap60Days: validatedResult.roadmap60Days,
      roadmap90Days: validatedResult.roadmap90Days,
      recommendations: validatedResult.recommendations,
    },
  });

  // 8. Log Activity
  await logActivity(
    userId,
    "ROADMAP_GENERATED",
    `Generated placement readiness index report: Score ${validatedResult.overallReadiness}%`
  );

  return readinessReport;
}
