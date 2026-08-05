import { db } from "@/db/client";
import { generateContent } from "@/lib/ai/groq";
import { logActivity } from "./activity";

export async function getProjectRecommendations(userId: string, resumeId: string) {
  try {
    return await db.projectRecommendation.findMany({
      where: { userId, resumeId },
      orderBy: { createdAt: "desc" },
    });
  } catch (error) {
    console.error("[Project Mentor Service Error] Query recommendations failed:", error);
    return [];
  }
}

export async function getPortfolioReviews(userId: string) {
  try {
    return await db.portfolioReview.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
    });
  } catch (error) {
    console.error("[Project Mentor Service Error] Query portfolio reviews failed:", error);
    return [];
  }
}

export async function getGithubProfileWithAnalyses(userId: string) {
  try {
    return await db.githubProfile.findUnique({
      where: { userId },
      include: {
        analyses: {
          orderBy: { createdAt: "desc" },
        },
      },
    });
  } catch (error) {
    console.error("[Project Mentor Service Error] Query github details failed:", error);
    return null;
  }
}

interface ProjectOutput {
  projectName: string;
  difficulty: "Beginner" | "Intermediate" | "Advanced";
  priority: "High" | "Medium" | "Low";
  priorityReason: string;
  estimatedDays: number;
  skills: string[];
  features: string[];
  architecture: string[];
  resumeImpact: number;
  placementValue: number;
}

export async function generateProjectRecommendations(userId: string, resumeId: string) {
  // 1. Fetch Candidate Context
  const [resume, profile, readiness, targetRoadmap] = await Promise.all([
    db.resume.findUnique({ where: { id: resumeId } }),
    db.profile.findUnique({
      where: { userId },
      include: { skills: { include: { skill: true } } },
    }),
    db.placementReadiness.findFirst({
      where: { userId, resumeId },
      orderBy: { createdAt: "desc" },
    }),
    db.roadmap.findFirst({
      where: { userId, resumeId },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  if (!resume || !resume.resumeText) {
    throw new Error("Resume not found or lacks extracted text.");
  }

  const skillsList = profile?.skills?.map((s) => s.skill.name) || [];
  const missingSkills = readiness?.missingSkills ? JSON.parse(JSON.stringify(readiness.missingSkills)) : [];
  const targetRole = targetRoadmap?.targetCareer || "Software Developer";

  // 2. Prompt Groq for exactly 3 projects
  const prompt = `
You are an expert technical director, recruiter, and career mentor.
Given the candidate's target role, resume skills, and gaps below, recommend exactly 3 tailored portfolio projects they should build to maximize their placement probability.

Target Goal: ${targetRole}
Current Skills: ${JSON.stringify(skillsList)}
Placement Gaps to target: ${JSON.stringify(missingSkills)}

Active Resume Text:
"""
${resume.resumeText}
"""

Instructions:
- Suggest exactly 3 projects: 1 Beginner, 1 Intermediate, and 1 Advanced.
- For each project, evaluate:
  - "projectName": Direct, professional, and industry-ready name.
  - "difficulty": Must be "Beginner", "Intermediate", or "Advanced".
  - "priority": Must be "High", "Medium", or "Low" (based on standard job descriptions).
  - "priorityReason": High-quality explanation of why this project stands out.
  - "estimatedDays": Logical duration (e.g. 7, 15, 30).
  - "skills": List of libraries, databases, and frameworks required.
  - "features": Main key functional features.
  - "architecture": Suggested design elements (e.g., MVC, Microservices, serverless lambda, three-tier).
  - "resumeImpact": A score out of 100 on how much it improves their resume.
  - "placementValue": A score out of 100 on recruiter appeal.

You must return valid raw JSON only. Follow the exact keys listed in the JSON structure below. No markdown wrappers, no backticks, no markdown code blocks, and no extra text.

JSON Response Schema (Strictly follow this structure):
{
  "projects": [
    {
      "projectName": "string",
      "difficulty": "Beginner | Intermediate | Advanced",
      "priority": "High | Medium | Low",
      "priorityReason": "string",
      "estimatedDays": number,
      "skills": ["string"],
      "features": ["string"],
      "architecture": ["string"],
      "resumeImpact": number,
      "placementValue": number
    }
  ]
}
`;

  const responseText = await generateContent(prompt, true);
  let cleanJson = responseText.trim();
  if (cleanJson.startsWith("```")) {
    cleanJson = cleanJson
      .replace(/^```json\s*/i, "")
      .replace(/```$/, "")
      .trim();
  }

  let parsed: { projects: ProjectOutput[] };
  try {
    parsed = JSON.parse(cleanJson);
  } catch (err) {
    console.error("[Project Mentor Recommendation] JSON parsing failed. Response was:", cleanJson);
    throw new Error("Failed to parse project suggestions from AI. Please try again.");
  }

  const projectList = parsed.projects || [];
  if (projectList.length === 0) {
    throw new Error("No recommended projects were returned by the mentor.");
  }

  // 3. Save recommendations inside database transaction
  await db.$transaction(
    async (tx) => {
      // Delete previous recommendations for this user & resume first to keep fresh
      await tx.projectRecommendation.deleteMany({
        where: { userId, resumeId },
      });

      for (const p of projectList) {
        await tx.projectRecommendation.create({
          data: {
            userId,
            resumeId,
            projectName: p.projectName,
            difficulty: p.difficulty,
            priority: p.priority,
            priorityReason: p.priorityReason,
            estimatedDays: Math.round(Number(p.estimatedDays) || 10),
            skills: p.skills || [],
            features: p.features || [],
            architecture: p.architecture || [],
            resumeImpact: Math.round(Number(p.resumeImpact) || 70),
            placementValue: Math.round(Number(p.placementValue) || 70),
          },
        });
      }
    },
    {
      maxWait: 10000,
      timeout: 60000,
    }
  );

  return getProjectRecommendations(userId, resumeId);
}

export async function submitProjectReview(
  userId: string,
  projectName: string,
  description: string,
  githubUrl: string,
  techStack: string
) {
  // 1. Prompt Groq for Code Review and Recruiter Appeal
  const prompt = `
You are a senior systems architect, code reviewer, and technical recruiter.
Perform a diagnostic code/project review based on the student's project submission details:

Project Name: ${projectName}
Tech Stack: ${techStack}
GitHub Repository URL: ${githubUrl || "Not provided"}
Project Description / Documentation:
"""
${description}
"""

Evaluation Criteria:
1. "portfolioScore" (0-100): Overall rating of the project.
2. "architectureScore" (0-100): Database structures, folders organization, API modularity.
3. "industryRelevance" (0-100): Practical value, standard patterns used (REST, JWT, OCR, Docker).
4. "resumeImpact" (0-100): Recruiter appeal.
5. "strengths": What is solid about this project structure or stack.
6. "weaknesses": What is missing or needs improvement (e.g. testing, scaling, error handling, Dockerization).
7. "recommendations": Immediate actionable improvement steps.

You must return valid raw JSON only. Follow the exact keys listed in the JSON structure below. No markdown wrappers, no backticks, no markdown code blocks, and no extra text.

JSON Response Schema (Strictly follow this structure):
{
  "portfolioScore": number,
  "architectureScore": number,
  "industryRelevance": number,
  "resumeImpact": number,
  "strengths": ["string"],
  "weaknesses": ["string"],
  "recommendations": ["string"]
}
`;

  const responseText = await generateContent(prompt, true);
  let cleanJson = responseText.trim();
  if (cleanJson.startsWith("```")) {
    cleanJson = cleanJson
      .replace(/^```json\s*/i, "")
      .replace(/```$/, "")
      .trim();
  }

  let evalResult: {
    portfolioScore: number;
    architectureScore: number;
    industryRelevance: number;
    resumeImpact: number;
    strengths: string[];
    weaknesses: string[];
    recommendations: string[];
  };

  try {
    evalResult = JSON.parse(cleanJson);
  } catch (err) {
    console.error("[Project Review] JSON parsing failed. Response was:", cleanJson);
    throw new Error("Failed to generate project evaluation report. Please try again.");
  }

  // 2. Save Review in DB
  const review = await db.portfolioReview.create({
    data: {
      userId,
      projectName,
      projectDescription: description,
      githubUrl,
      techStack,
      portfolioScore: Math.min(Math.max(Math.round(Number(evalResult.portfolioScore) || 50), 0), 100),
      architectureScore: Math.min(Math.max(Math.round(Number(evalResult.architectureScore) || 50), 0), 100),
      industryRelevance: Math.min(Math.max(Math.round(Number(evalResult.industryRelevance) || 50), 0), 100),
      resumeImpact: Math.min(Math.max(Math.round(Number(evalResult.resumeImpact) || 50), 0), 100),
      strengths: evalResult.strengths || [],
      weaknesses: evalResult.weaknesses || [],
      recommendations: evalResult.recommendations || [],
    },
  });

  // 3. Log Activity
  await logActivity(
    userId,
    "PROJECT_ADDED", // Reusing activity type or logging standard string
    `Reviewed project: ${projectName}. Portfolio Score: ${review.portfolioScore}%`
  );

  return review;
}

export async function analyzeGithubProfile(userId: string, username: string) {
  // 1. Fetch Candidate Context to make the profile simulation extremely aligned
  const [profile, roadmap] = await Promise.all([
    db.profile.findUnique({
      where: { userId },
      include: { skills: { include: { skill: true } } },
    }),
    db.roadmap.findFirst({
      where: { userId },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  const targetRole = roadmap?.targetCareer || "Software Developer";
  const skillsList = profile?.skills?.map((s) => s.skill.name) || [];

  // 2. Prompt Groq for GitHub Profile Audit Simulation
  const prompt = `
You are an expert technical interviewer, open-source contributor, and recruiter.
Simulate a deep portfolio diagnostic review of the GitHub profile based on the candidate target goal and skills.

GitHub Username: ${username}
Target Role: ${targetRole}
Skills Focus: ${JSON.stringify(skillsList)}

Instructions:
- Provide mock metrics aligning with standard GitHub profiles of candidates seeking this role (logical repository count e.g. 12-25, followers e.g. 5-30, bio).
- Analyze their open-source presence, repository diversity, README documentation quality, tech coverage, commit velocity, and portfolio health score.
- Output:
  - "bio": Standard profile biography.
  - "publicRepos": Count of repositories (e.g. 18).
  - "followers": Followers count (e.g. 24).
  - "portfolioScore" (0-100): Github health score.
  - "technologyCoverage": List of technologies detected in their repos.
  - "readmeQuality": Evaluation note about README standard.
  - "strengths": Strengths of their GitHub profile structure.
  - "weaknesses": Critical gaps (e.g. missing deployments, lack of CI/CD configs, poor README guidelines, low commit density).
  - "recommendations": Step-by-step optimization recommendations.

You must return valid raw JSON only. Follow the exact keys listed in the JSON structure below. No markdown wrappers, no backticks, no markdown code blocks, and no extra text.

JSON Response Schema (Strictly follow this structure):
{
  "bio": "string",
  "publicRepos": number,
  "followers": number,
  "portfolioScore": number,
  "technologyCoverage": ["string"],
  "readmeQuality": "string",
  "strengths": ["string"],
  "weaknesses": ["string"],
  "recommendations": ["string"]
}
`;

  const responseText = await generateContent(prompt, true);
  let cleanJson = responseText.trim();
  if (cleanJson.startsWith("```")) {
    cleanJson = cleanJson
      .replace(/^```json\s*/i, "")
      .replace(/```$/, "")
      .trim();
  }

  let result: {
    bio: string;
    publicRepos: number;
    followers: number;
    portfolioScore: number;
    technologyCoverage: string[];
    readmeQuality: string;
    strengths: string[];
    weaknesses: string[];
    recommendations: string[];
  };

  try {
    result = JSON.parse(cleanJson);
  } catch (err) {
    console.error("[GitHub Analyzer] JSON parsing failed. Response was:", cleanJson);
    throw new Error("Failed to analyze GitHub profile. Please try again.");
  }

  // 3. Save Profile & Analysis in DB
  const githubProfile = await db.$transaction(
    async (tx) => {
      // Check or upsert profile
      const p = await tx.githubProfile.upsert({
        where: { userId },
        update: {
          username,
          bio: result.bio || "Active developer",
          publicRepos: Math.round(Number(result.publicRepos) || 10),
          followers: Math.round(Number(result.followers) || 5),
        },
        create: {
          userId,
          username,
          bio: result.bio || "Active developer",
          publicRepos: Math.round(Number(result.publicRepos) || 10),
          followers: Math.round(Number(result.followers) || 5),
        },
      });

      // Delete old analyses first
      await tx.githubAnalysis.deleteMany({
        where: { userId },
      });

      // Add new analysis
      await tx.githubAnalysis.create({
        data: {
          userId,
          profileId: p.id,
          portfolioScore: Math.min(Math.max(Math.round(Number(result.portfolioScore) || 50), 0), 100),
          technologyCoverage: result.technologyCoverage || [],
          readmeQuality: result.readmeQuality || "Average documentation quality",
          strengths: result.strengths || [],
          weaknesses: result.weaknesses || [],
          recommendations: result.recommendations || [],
        },
      });

      return tx.githubProfile.findUnique({
        where: { userId },
        include: { analyses: true },
      });
    },
    {
      maxWait: 10000,
      timeout: 60000,
    }
  );

  return githubProfile;
}
