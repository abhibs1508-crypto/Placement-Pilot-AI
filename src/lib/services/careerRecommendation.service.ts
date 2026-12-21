import { db } from "@/db/client";
import { generateContent, safeJsonParse } from "@/lib/ai/groq";
import { getUserResumes } from "@/lib/services/resume";
import {
  VALID_CAREER_DOMAINS,
  CareerRecommendationAiOutput,
  CareerRecommendationItem,
  CareerOverviewStats,
} from "@/types/careerRecommendation";

export class CareerRecommendationService {
  /**
   * Generates Top 5 AI Career Recommendations for a user by analyzing:
   * - Resume Skills & Profile Skills
   * - Technologies, Frameworks, Databases & Tools Used
   * - Projects Built
   * - Experience & Education
   * - Resume Analysis Results (ATS score, strengths, weaknesses, suggestions)
   */
  public static async generateRecommendations(
    userId: string,
    resumeId?: string
  ): Promise<CareerRecommendationItem[]> {
    // 1. Parallel fetch user, profile, active resume, and latest resume analysis
    const [user, profile, resumes] = await Promise.all([
      db.user.findUnique({
        where: { id: userId },
      }),
      db.profile.findUnique({
        where: { userId },
        include: {
          skills: {
            include: {
              skill: true,
            },
          },
        },
      }),
      getUserResumes(userId),
    ]);

    if (!user) {
      throw new Error(`User not found with id: ${userId}`);
    }

    // Identify target resume (provided or active or latest)
    const targetResume = resumeId
      ? resumes.find((r: any) => r.id === resumeId)
      : resumes.find((r: any) => r.status === "ACTIVE") || resumes[0];

    const resumeText = targetResume?.resumeText || "";
    const analysis = targetResume?.analysis;

    // Compile candidate context
    const profileSkills =
      profile?.skills?.map((s: any) => s.skill?.name).filter(Boolean) || [];
    const collegeInfo = profile
      ? `${profile.collegeName || ""} ${profile.degree || ""} ${profile.stream || ""} (Graduation: ${profile.graduationYear || "N/A"}, CGPA: ${profile.cgpa || "N/A"})`
      : "Not provided";
    const targetRole = profile?.targetRole || "Not specified";

    const atsScore = analysis?.atsScore ?? 75;
    const skillScore = analysis?.skillScore ?? 75;
    const atsStrengths = Array.isArray(analysis?.strengths)
      ? analysis.strengths
      : typeof analysis?.strengths === "string"
      ? JSON.parse(analysis.strengths || "[]")
      : [];
    const atsWeaknesses = Array.isArray(analysis?.weaknesses)
      ? analysis.weaknesses
      : typeof analysis?.weaknesses === "string"
      ? JSON.parse(analysis.weaknesses || "[]")
      : [];
    const atsSuggestions = Array.isArray(analysis?.suggestions)
      ? analysis.suggestions
      : typeof analysis?.suggestions === "string"
      ? JSON.parse(analysis.suggestions || "[]")
      : [];

    // 2. Build AI Prompt evaluating all 15 predefined domains
    const domainsList = VALID_CAREER_DOMAINS.map((d) => `- ${d}`).join("\n");

    const prompt = `
You are a Principal Software Architect, Senior Placement Officer, and AI Career Strategist for PlacementPilot AI.
Your objective is to evaluate a candidate's complete profile and recommend the TOP 5 MOST SUITABLE CAREER DOMAINS for this specific user.

Available Career Domains to evaluate (Evaluate all 15, but select and rank ONLY the top 5 highest matching domains):
${domainsList}

Candidate Profile & Analysis Context:
- Target Role Preference: ${targetRole}
- Academic Background: ${collegeInfo}
- Profile Verified Skills: ${profileSkills.join(", ") || "Extracted from resume below"}
- ATS Analysis Score: ${atsScore}/100 | Skill Score: ${skillScore}/100
- Key Resume Strengths Detected: ${JSON.stringify(atsStrengths)}
- Resume Identified Weaknesses / Skill Gaps: ${JSON.stringify(atsWeaknesses)}
- Actionable Resume Improvement Suggestions: ${JSON.stringify(atsSuggestions)}

Candidate Resume Content:
"""
${resumeText.slice(0, 6000) || "No raw resume text available. Infer from verified skills and target role."}
"""

ANALYSIS CRITERIA:
Intelligently analyze:
1. Resume Skills (Programming languages, paradigms, core competencies)
2. Technologies Used (Libraries, SDKs, modern stacks)
3. Projects Built (Scale, architecture, problem complexity, domain relevance)
4. Tools Used (CI/CD, Git, IDEs, Docker, cloud tools)
5. Databases (SQL, NoSQL, ORMs, caching)
6. Frameworks (React, Next.js, Node.js, Spring Boot, FastAPI, etc.)
7. Experience & Internships
8. Education & Academic Rigor
9. ATS Resume Analysis Results

OUTPUT REQUIREMENTS:
Return EXACTLY the TOP 5 recommended careers in descending order of matchScore (highest match first).
For each recommendation, you MUST provide:
- careerName: Exactly one of the 15 domains listed above
- matchScore: Integer 0-100 indicating percentage match with current profile
- confidence: Integer 0-100 indicating AI confidence level in this recommendation
- industryDemand: Integer 0-100 indicating current market hiring demand (higher = more openings)
- salaryRange: Realistic current market salary range (e.g., "$95,000 - $135,000 / yr" or "₹10 - ₹22 LPA")
- strengths: Array of 3-5 specific strengths the candidate possesses for this career
- missingSkills: Array of 2-4 critical skills or tools the candidate still needs to learn
- growthPotential: Concise growth assessment ("Very High", "High", "Exponential", "Steady")
- reason: 1-2 concise, high-impact sentences explaining why this career is a strong match for this user
- nextSteps: Array of 3 specific, actionable recommendations (Quick Action Plan & Learning Priorities)
- learningPriority: "Immediate" | "High" | "Medium"

You MUST return pure raw JSON matching this schema:
{
  "recommendations": [
    {
      "careerName": "Full Stack Developer",
      "matchScore": 88,
      "confidence": 92,
      "industryDemand": 94,
      "salaryRange": "₹12 - ₹24 LPA ($100k - $145k)",
      "strengths": ["Strong TypeScript and React experience", "Solid REST API fundamentals", "Modern database schema design"],
      "missingSkills": ["GraphQL API architecture", "Docker containerization in production", "Redis caching"],
      "growthPotential": "Very High",
      "reason": "Your active full-stack web applications and proficiency in TypeScript make you a natural fit for high-growth product teams.",
      "nextSteps": ["Build a production-grade microservice with Redis caching", "Deploy an automated CI/CD pipeline on Docker", "Complete 5 mock full-stack architecture interviews"],
      "learningPriority": "Immediate"
    }
  ]
}
`;

    // 3. Send prompt to existing Groq infrastructure
    const responseText = await generateContent(prompt, {
      jsonMode: true,
      userId,
      moduleName: "career_recommendations",
    });

    // 4. Parse response
    const parsed = safeJsonParse(
      responseText,
      "CareerRecommendationService.generateRecommendations"
    );

    let rawList: any[] = [];
    if (Array.isArray(parsed)) {
      rawList = parsed;
    } else if (parsed && Array.isArray(parsed.recommendations)) {
      rawList = parsed.recommendations;
    } else if (parsed && Array.isArray(parsed.domains)) {
      rawList = parsed.domains;
    } else if (parsed && typeof parsed === "object") {
      // Find any array property
      const arrKey = Object.keys(parsed).find((k) => Array.isArray(parsed[k]));
      if (arrKey) {
        rawList = parsed[arrKey];
      }
    }

    if (!rawList || rawList.length === 0) {
      throw new Error(
        "Groq AI did not return a valid list of career recommendations."
      );
    }

    // Validate & sanitize top 5 career recommendations
    const validated: CareerRecommendationAiOutput[] = rawList
      .slice(0, 5)
      .map((item: any, idx: number) => {
        const careerName = String(
          item.careerName || item.domain || item.name || `Career Path ${idx + 1}`
        ).trim();
        const matchScore = Math.min(
          Math.max(
            Math.round(Number(item.matchScore || item.readinessScore || 70)),
            0
          ),
          100
        );
        const confidence = Math.min(
          Math.max(
            Math.round(Number(item.confidence || item.confidenceScore || 85)),
            0
          ),
          100
        );
        const industryDemand = Math.min(
          Math.max(
            Math.round(Number(item.industryDemand || item.demand || 80)),
            0
          ),
          100
        );
        const salaryRange = String(
          item.salaryRange || "₹10 - ₹20 LPA ($90,000 - $130,000)"
        ).trim();
        const growthPotential = String(
          item.growthPotential || "High"
        ).trim();
        const reason = String(
          item.reason ||
            "Recommended based on strong alignment between your technical skill set and market demand."
        ).trim();
        const learningPriority = String(
          item.learningPriority || "High"
        ).trim();

        const strengths = Array.isArray(item.strengths)
          ? item.strengths.map((s: any) => String(s).trim()).filter(Boolean)
          : ["Demonstrated technical foundation", "Applied problem solving"];

        const missingSkills = Array.isArray(item.missingSkills)
          ? item.missingSkills
              .map((s: any) => String(s).trim())
              .filter(Boolean)
          : ["System scalability", "Production deployment"];

        const nextSteps = Array.isArray(item.nextSteps)
          ? item.nextSteps.map((s: any) => String(s).trim()).filter(Boolean)
          : Array.isArray(item.suggestions)
          ? item.suggestions.map((s: any) => String(s).trim()).filter(Boolean)
          : ["Review core fundamentals", "Implement capstone project"];

        return {
          careerName,
          matchScore,
          confidence,
          industryDemand,
          salaryRange,
          strengths,
          missingSkills,
          growthPotential,
          reason,
          nextSteps,
          learningPriority,
        };
      });

    // 5. Store recommendations in database inside a transaction
    const targetResumeId = targetResume?.id || null;

    const savedRecords = await db.$transaction(async (tx) => {
      // Clear previous recommendations for this user to keep exactly top 5 active
      await tx.careerRecommendation.deleteMany({
        where: { userId },
      });

      const records = [];
      for (const rec of validated) {
        const created = await tx.careerRecommendation.create({
          data: {
            userId,
            resumeId: targetResumeId,
            careerName: rec.careerName,
            matchScore: rec.matchScore,
            confidenceScore: rec.confidence,
            industryDemand: rec.industryDemand,
            growthPotential: rec.growthPotential,
            salaryRange: rec.salaryRange,
            reason: rec.reason,
            strengths: rec.strengths,
            missingSkills: rec.missingSkills,
            nextSteps: rec.nextSteps,
            learningPriority: rec.learningPriority,

            // Legacy backward-compatibility mappings
            domain: rec.careerName,
            readinessScore: rec.matchScore,
            suggestions: rec.nextSteps,
          },
        });
        records.push(created);
      }
      return records;
    });

    // 6. Return top 5 career matches mapped to standard interface
    return savedRecords.map(this.mapDbRecordToItem);
  }

  /**
   * Retrieve stored career recommendations for a user.
   */
  public static async getRecommendationsByUserId(
    userId: string
  ): Promise<CareerRecommendationItem[]> {
    try {
      const records = await db.careerRecommendation.findMany({
        where: { userId },
        orderBy: [{ matchScore: "desc" }, { createdAt: "desc" }],
        take: 5,
      });

      return records.map(this.mapDbRecordToItem);
    } catch (error) {
      console.error(
        "[CareerRecommendationService] Failed to fetch recommendations by userId:",
        error
      );
      return [];
    }
  }

  /**
   * Retrieve stored career recommendations for a specific resume.
   */
  public static async getRecommendationsByResumeId(
    resumeId: string
  ): Promise<CareerRecommendationItem[]> {
    try {
      const records = await db.careerRecommendation.findMany({
        where: { resumeId },
        orderBy: [{ matchScore: "desc" }, { createdAt: "desc" }],
        take: 5,
      });

      return records.map(this.mapDbRecordToItem);
    } catch (error) {
      console.error(
        "[CareerRecommendationService] Failed to fetch recommendations by resumeId:",
        error
      );
      return [];
    }
  }

  /**
   * Retrieve the top-ranked career recommendation for dashboard quick stats.
   */
  public static async getTopRecommendation(
    userId: string
  ): Promise<CareerRecommendationItem | null> {
    const list = await this.getRecommendationsByUserId(userId);
    return list.length > 0 ? list[0] : null;
  }

  /**
   * Helper to compute overview statistics for the user's recommendations.
   */
  public static computeOverviewStats(
    recommendations: CareerRecommendationItem[]
  ): CareerOverviewStats {
    if (recommendations.length === 0) {
      return {
        topCareer: "Not Available",
        topMatchScore: 0,
        topDemand: 0,
        averageMatchScore: 0,
        totalEvaluated: 0,
        salaryRange: "N/A",
      };
    }

    const top = recommendations[0];
    const avgScore = Math.round(
      recommendations.reduce((acc, curr) => acc + curr.matchScore, 0) /
        recommendations.length
    );

    return {
      topCareer: top.careerName,
      topMatchScore: top.matchScore,
      topDemand: top.industryDemand,
      averageMatchScore: avgScore,
      totalEvaluated: recommendations.length,
      salaryRange: top.salaryRange,
    };
  }

  /**
   * Helper to deserialize JSON fields safely from Prisma MySQL records.
   */
  private static mapDbRecordToItem(record: any): CareerRecommendationItem {
    const parseJson = (val: any): string[] => {
      if (Array.isArray(val)) return val;
      if (typeof val === "string") {
        try {
          const parsed = JSON.parse(val);
          return Array.isArray(parsed) ? parsed : [val];
        } catch {
          return [val];
        }
      }
      return [];
    };

    return {
      id: record.id,
      userId: record.userId,
      resumeId: record.resumeId,
      careerName: record.careerName || record.domain || "Software Engineer",
      matchScore: record.matchScore ?? record.readinessScore ?? 0,
      confidenceScore: record.confidenceScore ?? 85,
      industryDemand: record.industryDemand ?? 80,
      growthPotential: record.growthPotential || "High",
      salaryRange:
        record.salaryRange || "₹10 - ₹20 LPA ($90,000 - $130,000)",
      reason: record.reason || "",
      strengths: parseJson(record.strengths),
      missingSkills: parseJson(record.missingSkills),
      nextSteps: parseJson(record.nextSteps || record.suggestions),
      learningPriority: record.learningPriority || "High",
      createdAt: record.createdAt,
      domain: record.domain || record.careerName,
      readinessScore: record.readinessScore ?? record.matchScore,
      suggestions: parseJson(record.suggestions || record.nextSteps),
    };
  }
}
