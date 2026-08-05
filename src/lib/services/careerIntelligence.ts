import { db } from "@/db/client";
import { generateContent } from "@/lib/ai/groq";
import { logActivity } from "./activity";

interface DomainRecommendationJson {
  domain: string;
  readinessScore: number;
  strengths: string[];
  missingSkills: string[];
  suggestions: string[];
}

interface JobRecommendationJson {
  title: string;
  matchScore: number;
}

interface CareerIntelligenceJsonResult {
  domains: DomainRecommendationJson[];
  recommendedJobs: JobRecommendationJson[];
}

export async function getCareerRecommendations(resumeId: string) {
  try {
    return await db.careerRecommendation.findMany({
      where: { resumeId },
      orderBy: { readinessScore: "desc" },
    });
  } catch (error) {
    console.error("[Career Intel Service Error] Query failed:", error);
    return [];
  }
}

export async function generateCareerIntelligence(userId: string, resumeId: string, resumeText: string) {
  // 1. Prompt engineering for Career Domain and Job Recommendations
  const prompt = `
You are an expert career intelligence architect, professional recruiter, and LLM systems engineer.
Analyze the candidate's resume text below and generate the career intelligence analysis:
1. Top 5 Career Domains (e.g., Frontend Developer, Full Stack Developer, DevOps Engineer, AI Engineer, UI/UX Engineer, Backend Developer, Cloud Engineer) that best match the candidate's experience, skills, and projects.
2. For each of the 5 domains, provide:
   - A realistic "readinessScore" (0-100).
   - "strengths": at least 3 custom strengths matching this domain.
   - "missingSkills": critical technical skills or tools missing for this domain.
   - "suggestions": actionable learning steps or project suggestions.
3. Top 10 Recommended Jobs that match their skills and domains. For each job, provide:
   - "title": Job title.
   - "matchScore": Match score percentage (0-100).

Candidate Resume Text:
"""
${resumeText}
"""

You must return valid raw JSON only. No markdown, no backticks, no markdown code blocks, and no extra text.

JSON Response Schema (Strictly follow this structure):
{
  "domains": [
    {
      "domain": "string",
      "readinessScore": number,
      "strengths": string[],
      "missingSkills": string[],
      "suggestions": string[]
    }
  ],
  "recommendedJobs": [
    {
      "title": "string",
      "matchScore": number
    }
  ]
}
`;

  // 2. Call Groq
  const responseText = await generateContent(prompt, true);

  // 3. Clean and parse JSON response
  let cleanJson = responseText.trim();
  if (cleanJson.startsWith("```")) {
    cleanJson = cleanJson
      .replace(/^```json\s*/i, "")
      .replace(/```$/, "")
      .trim();
  }

  let parsedResult: CareerIntelligenceJsonResult;
  try {
    parsedResult = JSON.parse(cleanJson);
  } catch (parseErr) {
    console.error("[Career Intel Service] JSON parsing failed. Clean response was:", cleanJson);
    throw new Error("Groq career intelligence response is not valid JSON. Please try again.");
  }

  // 4. Validate output (No fallbacks allowed)
  if (!parsedResult.domains || !Array.isArray(parsedResult.domains) || parsedResult.domains.length === 0) {
    throw new Error("No career domains returned from Groq Career Intelligence.");
  }
  if (!parsedResult.recommendedJobs || !Array.isArray(parsedResult.recommendedJobs) || parsedResult.recommendedJobs.length === 0) {
    throw new Error("No recommended jobs returned from Groq Career Intelligence.");
  }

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
    if (filtered.length === 0) {
      throw new Error(`Field ${fieldName} must contain at least one non-empty AI observation.`);
    }
    return filtered;
  };

  const validatedDomains = parsedResult.domains.map((dom, idx) => {
    return {
      domain: String(dom.domain).trim(),
      readinessScore: validateScore(dom.readinessScore, `domains[${idx}].readinessScore`),
      strengths: validateArray(dom.strengths, `domains[${idx}].strengths`),
      missingSkills: validateArray(dom.missingSkills, `domains[${idx}].missingSkills`),
      suggestions: validateArray(dom.suggestions, `domains[${idx}].suggestions`),
    };
  });

  const validatedRecommendedJobs = parsedResult.recommendedJobs.map((job, idx) => {
    return {
      title: String(job.title).trim(),
      matchScore: validateScore(job.matchScore, `recommendedJobs[${idx}].matchScore`),
    };
  });

  // 5. Database operations inside transaction to save CareerRecommendations and update ResumeAnalysis with recommendedJobs
  await db.$transaction(
    async (tx) => {
      // Delete existing career recommendations if any (overwrite)
      await tx.careerRecommendation.deleteMany({
        where: { resumeId },
      });

      // Create the new CareerRecommendations
      for (const d of validatedDomains) {
        await tx.careerRecommendation.create({
          data: {
            resumeId,
            domain: d.domain,
            readinessScore: d.readinessScore,
            strengths: d.strengths,
            missingSkills: d.missingSkills,
            suggestions: d.suggestions,
          },
        });
      }

      // Update ResumeAnalysis with the recommendedJobs Json column
      await tx.resumeAnalysis.updateMany({
        where: { resumeId },
        data: {
          recommendedJobs: validatedRecommendedJobs as any,
        },
      });
    },
    {
      maxWait: 10000,
      timeout: 60000,
    }
  );

  // 6. Log Activity
  await logActivity(
    userId,
    "ROADMAP_GENERATED",
    `Generated career intelligence and job recommendations for resume ${resumeId}`
  );

  return {
    domains: validatedDomains,
    recommendedJobs: validatedRecommendedJobs,
  };
}
