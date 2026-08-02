import { db } from "@/db/client";
import { generateContent } from "@/lib/ai/groq";
import { logActivity } from "./activity";

export async function getUserJobMatches(userId: string) {
  try {
    return await db.jobMatch.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      include: {
        resume: {
          select: {
            fileName: true,
            version: true,
          },
        },
      },
    });
  } catch (error) {
    console.error("[Job Match Service Error] Query failed:", error);
    return [];
  }
}

export async function getJobMatchDetails(userId: string, matchId: string) {
  try {
    const match = await db.jobMatch.findUnique({
      where: { id: matchId },
      include: {
        resume: {
          select: {
            fileName: true,
            version: true,
          },
        },
      },
    });
    if (!match || match.userId !== userId) {
      throw new Error("Job Match record not found or access denied.");
    }
    return match;
  } catch (error) {
    console.error("[Job Match Service Error] Query failed:", error);
    throw error;
  }
}

interface MatchJsonResult {
  matchPercentage: number;
  matchedSkills: string[];
  missingSkills: string[];
  strengths: string[];
  weaknesses: string[];
  recommendations: string[];
}

export async function createJobMatch(
  userId: string,
  resumeId: string,
  jobTitle: string,
  companyName: string | null,
  jobDescription: string
) {
  // 1. Verify resume ownership
  const resume = await db.resume.findUnique({
    where: { id: resumeId },
  });

  if (!resume || resume.userId !== userId) {
    throw new Error("Resume not found or unauthorized access.");
  }

  if (!resume.resumeText || resume.resumeText.trim().length === 0) {
    throw new Error("The selected resume has no parsed text to analyze.");
  }

  // 2. Build Prompt comparing candidate resume details vs the job description
  const prompt = `
You are an expert technical recruiter, talent analyst, and career coach.
Analyze the candidate's resume text against the target job description to compute a detailed, custom job match analysis.

Candidate Resume Text:
"""
${resume.resumeText}
"""

Target Job Description:
"""
${jobDescription}
"""

Evaluate the fit dynamically on the following criteria:
1. Technical Skills: Compare technologies, languages, libraries, frameworks.
2. Experience & Projects: Match responsibilities, roles, projects.
3. Keyword Alignment & Fit: Identify gaps, overlaps, role fit.

Instructions:
- Calculate a dynamic "matchPercentage" (integer, 0 to 100). Be objective and realistic. An exact match is 85-100, good match is 70-84, average match is 50-69, weak match is 0-49.
- Extract "matchedSkills" (skills actually present in both resume and job description).
- Extract "missingSkills" (critical skills in job description that are missing from the resume).
- Generate custom "strengths" (at least 3 specific points where candidate matches or exceeds requirements, referencing their projects/experience).
- Generate custom "weaknesses" (at least 3 specific points where candidate lacks experience or skill density, referencing their resume details vs job description).
- Generate custom "recommendations" (at least 3 actionable suggestions to bridge the gap, e.g. "Add a Docker deployment to Project X", "Obtain Certification Y", etc.).

All response points in matched/missing skills, strengths, weaknesses, and recommendations MUST be explicitly customized to this candidate's resume and this job description. Do NOT use generic mock details or templates.

JSON Response Schema (Strictly follow this structure. Output valid raw JSON only, no markdown wrappers, no backticks, no markdown code blocks, and no extra text):
{
  "matchPercentage": number (0-100),
  "matchedSkills": string[],
  "missingSkills": string[],
  "strengths": string[],
  "weaknesses": string[],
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

  let parsedResult: MatchJsonResult;
  try {
    parsedResult = JSON.parse(cleanJson);
  } catch (parseErr) {
    console.error("[Job Match Service] JSON parsing failed. Clean response was:", cleanJson);
    throw new Error("Groq match response is not valid JSON. Please try again.");
  }

  // 5. Strict validation (No hardcoded mock values or fallbacks)
  const validatePercentage = (val: any) => {
    if (val === undefined || val === null) {
      throw new Error("Missing matchPercentage from AI analysis response.");
    }
    const num = Number(val);
    if (isNaN(num)) {
      throw new Error(`Invalid matchPercentage: ${val}`);
    }
    return Math.min(Math.max(Math.round(num), 0), 100);
  };

  const validateArray = (arr: any, fieldName: string) => {
    if (!Array.isArray(arr)) {
      throw new Error(`Expected an array for field: ${fieldName}`);
    }
    const filtered = arr
      .map((item) => String(item).trim())
      .filter((item) => item.length > 0);
    if (filtered.length === 0 && fieldName !== "missingSkills" && fieldName !== "matchedSkills") {
      throw new Error(`Field ${fieldName} must contain at least one non-empty AI observation.`);
    }
    return filtered;
  };

  const validatedResult: MatchJsonResult = {
    matchPercentage: validatePercentage(parsedResult.matchPercentage),
    matchedSkills: validateArray(parsedResult.matchedSkills, "matchedSkills"),
    missingSkills: validateArray(parsedResult.missingSkills, "missingSkills"),
    strengths: validateArray(parsedResult.strengths, "strengths"),
    weaknesses: validateArray(parsedResult.weaknesses, "weaknesses"),
    recommendations: validateArray(parsedResult.recommendations, "recommendations"),
  };

  // 6. Save to Database
  const match = await db.jobMatch.create({
    data: {
      userId,
      resumeId,
      jobTitle,
      companyName,
      jobDescription,
      matchPercentage: validatedResult.matchPercentage,
      matchedSkills: validatedResult.matchedSkills,
      missingSkills: validatedResult.missingSkills,
      strengths: validatedResult.strengths,
      weaknesses: validatedResult.weaknesses,
      recommendations: validatedResult.recommendations,
    },
  });

  // 7. Log Activity
  await logActivity(
    userId,
    "PROFILE_UPDATED",
    `Ran job match analysis for ${jobTitle} at ${companyName || "Unknown"}: Score ${validatedResult.matchPercentage}%`
  );

  return match;
}
