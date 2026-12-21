import { db } from "@/db/client";
import { AnalysisStatus } from "@prisma/client";
import { generateContent, safeJsonParse } from "@/lib/ai/groq";
import { generateCareerIntelligence } from "@/lib/services/careerIntelligence";
import { CareerRecommendationService } from "@/lib/services/careerRecommendation.service";

/**
 * Retrieves the analysis record associated with a specific resume.
 */
export async function getResumeAnalysis(resumeId: string) {
  try {
    return await db.resumeAnalysis.findUnique({
      where: { resumeId },
    });
  } catch (error) {
    console.error("[Resume Analysis Service Error] Query failed:", error);
    return null;
  }
}

interface AnalysisJsonResult {
  atsScore: number;
  skillScore: number;
  grammarScore: number;
  overallScore: number;
  strengths: string[];
  weaknesses: string[];
  suggestions: string[];
}

/**
 * Validates, executes, and persists a Groq AI resume analysis.
 * Implements strict user isolation checks and handles parsing errors.
 */
export async function analyzeResume(userId: string, resumeId: string) {
  // 1. Verify ownership and check text extraction status
  const resume = await db.resume.findUnique({
    where: { id: resumeId },
    include: { analysis: true },
  });

  if (!resume || resume.userId !== userId) {
    throw new Error("Resume not found or unauthorized analysis request.");
  }

  if (!resume.resumeText || resume.resumeText.trim().length === 0) {
    throw new Error("This resume does not contain extracted text. Please re-upload or ensure text is parsed first.");
  }

  // 2. Initialize or update analysis record status to ANALYZING
  let analysisRecord = resume.analysis;
  if (!analysisRecord) {
    analysisRecord = await db.resumeAnalysis.create({
      data: {
        resumeId,
        atsScore: 0,
        skillScore: 0,
        grammarScore: 0,
        overallScore: 0,
        strengths: [],
        weaknesses: [],
        suggestions: [],
        analysisStatus: AnalysisStatus.ANALYZING,
      },
    });
  } else {
    analysisRecord = await db.resumeAnalysis.update({
      where: { resumeId },
      data: {
        analysisStatus: AnalysisStatus.ANALYZING,
        textError: null,
      },
    });
  }

  try {
    // 3. Prompt engineering: Request strict JSON structure with deep dynamic auditing
    const prompt = `
You are an expert ATS (Applicant Tracking System) parser, Technical Recruiter, and Resume Optimization engineer.
Your task is to perform a rigorous, completely customized, and dynamic AI evaluation of the resume text below.

You must evaluate the resume based on the following metrics:
1. ATS Score (0-100): Grade the resume's machine-readability, formatting simplicity, keyword density, section headers, clear layout structure, presence of basic contact information, and match against industry tracking systems.
2. Skill Score (0-100): Measure the density, relevance, and alignment of technical skills, libraries, and frameworks (e.g. React, Next.js, Node.js, Prisma, Java, Python, Docker, AWS, etc.) mentioned in projects, experience, or skills sections.
3. Grammar Score (0-100): Grade the professional writing quality, spelling, grammar, structure, tone, and use of strong active action verbs (e.g., "designed", "engineered", "streamlined") instead of weak passive phrasing.
4. Overall Score (0-100): A dynamically weighted average of the ATS, Skill, and Grammar scores based on the quality of the overall profile.

Strict Prompt Instructions for Strengths, Weaknesses, and Suggestions:
- You must output exactly 3 strengths, 3 weaknesses, and 3 suggestions.
- Do NOT use generic, static placeholder sentences, templates, or filler phrases (such as "Strong nextjs implementation" or "lack of quantified metrics" unless that specific tech or issue is directly present/absent in the text).
- Every single point in the strengths, weaknesses, and suggestions arrays MUST be explicitly tailored to the specific candidate's resume content. Refer to their actual project names, specific technologies listed, target role, education details, certifications, or lack thereof. Make each point a concrete, detailed observation.

Resume Text to analyze:
"""
${resume.resumeText}
"""

JSON Response Schema (Strictly follow this structure. Output valid raw JSON only, no markdown wrappers, no backticks, no markdown code blocks, and no extra text):
{
  "atsScore": number (0-100),
  "skillScore": number (0-100),
  "grammarScore": number (0-100),
  "overallScore": number (0-100),
  "strengths": string[] (exactly 3 customized bullet points),
  "weaknesses": string[] (exactly 3 customized bullet points),
  "suggestions": string[] (exactly 3 customized bullet points)
}
`;

    // 4. Invoke Groq API in JSON Mode
    const responseText = await generateContent(prompt, true);

    // 5. Clean and parse JSON response
    const parsedResult = safeJsonParse(responseText, "Resume Analysis Service");
    if (parsedResult && parsedResult.success === false && parsedResult.error === "AI_RESPONSE_PARSE_FAILED") {
      // Write failure log to database
      await db.resumeAnalysis.update({
        where: { resumeId },
        data: {
          analysisStatus: AnalysisStatus.FAILED,
          textError: "AI_RESPONSE_PARSE_FAILED",
        },
      });
      return parsedResult as any;
    }

    // 6. Validate parsed schema properties and range constraints (No hardcoded fallbacks allowed)
    const validateScore = (val: any, fieldName: string) => {
      if (val === undefined || val === null) {
        throw new Error(`Missing required score field: ${fieldName}`);
      }
      const num = Number(val);
      if (isNaN(num)) {
        throw new Error(`Invalid non-numeric value for score field ${fieldName}: ${val}`);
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
      if (filtered.length === 0) {
        throw new Error(`Field ${fieldName} must contain at least one non-empty observation.`);
      }
      return filtered;
    };

    const validatedResult: AnalysisJsonResult = {
      atsScore: validateScore(parsedResult.atsScore, "atsScore"),
      skillScore: validateScore(parsedResult.skillScore, "skillScore"),
      grammarScore: validateScore(parsedResult.grammarScore, "grammarScore"),
      overallScore: validateScore(parsedResult.overallScore, "overallScore"),
      strengths: validateArray(parsedResult.strengths, "strengths"),
      weaknesses: validateArray(parsedResult.weaknesses, "weaknesses"),
      suggestions: validateArray(parsedResult.suggestions, "suggestions"),
    };

    // 6.5. Generate Career Intelligence (Legacy Domain recommendations)
    await generateCareerIntelligence(userId, resumeId, resume.resumeText);

    // 6.6. Generate Top 5 AI Career Recommendations
    try {
      await CareerRecommendationService.generateRecommendations(userId, resumeId);
    } catch (careerRecError) {
      console.error("[CareerRecommendationService Error] Non-blocking recommendation generation failure:", careerRecError);
    }

    // 7. Update database record to COMPLETED with values
    return await db.resumeAnalysis.update({
      where: { resumeId },
      data: {
        atsScore: validatedResult.atsScore,
        skillScore: validatedResult.skillScore,
        grammarScore: validatedResult.grammarScore,
        overallScore: validatedResult.overallScore,
        strengths: validatedResult.strengths,
        weaknesses: validatedResult.weaknesses,
        suggestions: validatedResult.suggestions,
        analysisStatus: AnalysisStatus.COMPLETED,
        analyzedAt: new Date(),
      },
    });
  } catch (error: any) {
    console.error("[Resume Analysis Service] Analysis pipeline failed:", error);

    // Write failure log to database
    await db.resumeAnalysis.update({
      where: { resumeId },
      data: {
        analysisStatus: AnalysisStatus.FAILED,
        textError: error.message || "Failed to parse Groq analysis outputs.",
      },
    });

    throw new Error(error.message || "Resume analysis pipeline failed.");
  }
}
