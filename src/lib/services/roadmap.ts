import { db } from "@/db/client";
import { generateContent } from "@/lib/ai/groq";
import { logActivity } from "./activity";

export async function getUserRoadmaps(userId: string) {
  try {
    return await db.roadmap.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
    });
  } catch (error) {
    console.error("[Roadmap Service Error] Query failed:", error);
    return [];
  }
}

export async function getRoadmapDetails(userId: string, roadmapId: string) {
  try {
    return await db.roadmap.findFirst({
      where: { id: roadmapId, userId },
      include: {
        milestones: {
          orderBy: { order: "asc" },
        },
        progress: true,
      },
    });
  } catch (error) {
    console.error("[Roadmap Details Service Error] Query failed:", error);
    return null;
  }
}

interface PathSuggestion {
  pathName: string;
  pathDescription: string;
  alignmentScore: string;
  targetRole: string;
}

export async function detectRoadmapPaths(userId: string, resumeId: string, targetGoal: string) {
  const [resume, profile] = await Promise.all([
    db.resume.findUnique({ where: { id: resumeId } }),
    db.profile.findUnique({
      where: { userId },
      include: { skills: { include: { skill: true } } },
    }),
  ]);

  if (!resume || !resume.resumeText) {
    throw new Error("Resume text not found. Please upload a resume first.");
  }

  const skillsList = profile?.skills?.map((s) => s.skill.name) || [];

  const prompt = `
You are an expert AI Career Navigator, recruiter, and LLM engineer.
Given the candidate's Resume text, skills list, and target career goal below, identify exactly 3 possible framework paths or technology stacks they could choose to achieve their goal.

Candidate Target Goal: ${targetGoal}
Current Profile Skills: ${JSON.stringify(skillsList)}

Active Resume Text:
"""
${resume.resumeText}
"""

For this target goal, propose 3 alternative paths. For example:
- AI Engineer: Machine Learning Path, Deep Learning Path, NLP Path, MLOps Path.
- Full Stack: MERN Stack, Spring Boot Full Stack, .NET Full Stack.
- Cloud Engineer: AWS Path, Azure Path, GCP Path.

For each path, evaluate how well they align with their current skills and output a percentage score (e.g., "85%") in "alignmentScore".

You must return valid raw JSON only. Follow the exact keys listed in the JSON structure below. No markdown wrappers, no backticks, no markdown code blocks, and no extra text.

JSON Response Schema (Strictly follow this structure):
{
  "paths": [
    {
      "pathName": "string",
      "pathDescription": "string",
      "alignmentScore": "string",
      "targetRole": "string"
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

  try {
    let suggestedPaths: PathSuggestion[] = [];
    const parsed = JSON.parse(cleanJson);
    if (Array.isArray(parsed)) {
      suggestedPaths = parsed;
    } else if (parsed && typeof parsed === "object") {
      const keys = ["paths", "suggestedPaths", "data"];
      for (const k of keys) {
        if (Array.isArray(parsed[k])) {
          suggestedPaths = parsed[k];
          break;
        }
      }
    }

    if (suggestedPaths.length === 0) {
      throw new Error("Suggested paths array is empty or structure is invalid.");
    }
    return suggestedPaths;
  } catch (err: any) {
    console.error("[Roadmap Service] Path detection parsing failed. Clean response was:", cleanJson);
    throw new Error(err.message || "Failed to parse suggested paths from AI. Please try again.");
  }
}

interface MilestoneInput {
  title: string;
  description: string;
  difficulty: "Beginner" | "Intermediate" | "Advanced" | "Placement Ready";
  estimatedDays: number;
  resources: {
    documentation: string;
    roadmap: string;
    youtube: string;
    practice: string;
  };
  projects: string[];
}

export async function createRoadmap(
  userId: string,
  resumeId: string,
  targetGoal: string,
  selectedPath: string,
  alignmentScore?: string
) {
  // 1. Fetch details
  const [resume, profile, existingReadiness] = await Promise.all([
    db.resume.findUnique({
      where: { id: resumeId },
      include: { analysis: true },
    }),
    db.profile.findUnique({
      where: { userId },
      include: { skills: { include: { skill: true } } },
    }),
    db.placementReadiness.findFirst({
      where: { userId, resumeId },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  if (!resume || !resume.resumeText) {
    throw new Error("Resume not found or lacks extracted text.");
  }

  const skillsList = profile?.skills?.map((s) => s.skill.name) || [];
  const currentReadinessVal = existingReadiness?.overallReadiness || 70; // Baseline defaults to 70 if no report

  // 2. Build Groq Prompt
  const prompt = `
You are an expert AI Career Navigator and Senior Technical Coach.
Create a personalized 5-step to 8-step learning roadmap to guide the candidate from their current skill level to placement readiness for their Target Career Goal and Selected Tech Stack.

Target Career Goal: ${targetGoal}
Selected Path: ${selectedPath}
Candidate Current Skills: ${JSON.stringify(skillsList)}

Active Resume Text:
"""
${resume.resumeText}
"""

Evaluate their current technical level and outline a sequence of ordered milestones to bridge their skill gaps. Each milestone must contain:
1. "title": Specific tech skill or standard (e.g. "React state management", "Spring Boot REST APIs", "Kubernetes cluster management").
2. "description": What concepts they must learn.
3. "difficulty": "Beginner", "Intermediate", "Advanced", or "Placement Ready".
4. "estimatedDays": Logical duration (e.g., 7, 14, 21).
5. "resources": Documentation links/topics, detailed roadmap search phrase, Youtube search keywords/channels, and practice platforms.
6. "projects": A list of at least 2 recommended project titles they should build to prove competency.

You must return valid raw JSON only. Follow the exact keys listed in the JSON structure below. No markdown wrappers, no backticks, no markdown code blocks, and no extra text.

JSON Response Schema (Strictly follow this structure):
{
  "milestones": [
    {
      "title": "string",
      "description": "string",
      "difficulty": "Beginner | Intermediate | Advanced | Placement Ready",
      "estimatedDays": number,
      "resources": {
        "documentation": "string",
        "roadmap": "string",
        "youtube": "string",
        "practice": "string"
      },
      "projects": ["string"]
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

  let roadmapData: { milestones: MilestoneInput[] };
  try {
    roadmapData = JSON.parse(cleanJson);
  } catch (err) {
    console.error("[Roadmap Service] Milestone generation parsing failed. Clean response was:", cleanJson);
    throw new Error("Groq roadmap response is not valid JSON. Please try again.");
  }

  if (!roadmapData.milestones || !Array.isArray(roadmapData.milestones) || roadmapData.milestones.length === 0) {
    throw new Error("No milestones returned by Groq.");
  }

  // 3. Insert Database transaction
  const newRoadmap = await db.$transaction(
    async (tx) => {
      // A. Create Roadmap
      const r = await tx.roadmap.create({
        data: {
          userId,
          resumeId,
          targetCareer: targetGoal,
          selectedPath,
          currentReadiness: currentReadinessVal,
          targetReadiness: Math.max(currentReadinessVal + 15, 95),
        },
      });

      // B. Create Milestones and initialize progress records
      for (let i = 0; i < roadmapData.milestones.length; i++) {
        const mInput = roadmapData.milestones[i];
        const milestone = await tx.roadmapMilestone.create({
          data: {
            roadmapId: r.id,
            title: mInput.title,
            description: mInput.description,
            difficulty: mInput.difficulty,
            estimatedDays: Number(mInput.estimatedDays) || 7,
            resources: mInput.resources as any,
            projects: mInput.projects as any,
            order: i + 1,
          },
        });

        await tx.roadmapProgress.create({
          data: {
            roadmapId: r.id,
            milestoneId: milestone.id,
            completed: false,
          },
        });
      }

      return r;
    },
    {
      maxWait: 10000,
      timeout: 60000,
    }
  );

  // 4. Log activity
  await logActivity(
    userId,
    "ROADMAP_GENERATED",
    `Created interactive ${selectedPath} roadmap for target goal: ${targetGoal}`
  );

  return newRoadmap;
}

export async function toggleMilestoneCompletion(
  userId: string,
  roadmapId: string,
  milestoneId: string,
  completed: boolean
) {
  // 1. Verify ownership & update
  const progressRecord = await db.roadmapProgress.findFirst({
    where: {
      roadmapId,
      milestoneId,
      roadmap: { userId },
    },
  });

  if (!progressRecord) {
    throw new Error("Milestone progress record not found or access denied.");
  }

  await db.roadmapProgress.update({
    where: {
      id: progressRecord.id,
    },
    data: {
      completed,
      completedAt: completed ? new Date() : null,
    },
  });

  // 2. Recalculate currentReadiness
  const milestones = await db.roadmapMilestone.findMany({
    where: { roadmapId },
  });
  
  const progressList = await db.roadmapProgress.findMany({
    where: { roadmapId },
  });

  const total = progressList.length;
  const completedCount = progressList.filter((p) => p.completed).length;

  const activeRoadmap = await db.roadmap.findUnique({
    where: { id: roadmapId },
  });

  if (activeRoadmap && total > 0) {
    // Read the baseline overall readiness for this resume
    const readinessReport = await db.placementReadiness.findFirst({
      where: { userId, resumeId: activeRoadmap.resumeId },
      orderBy: { createdAt: "desc" },
    });

    const baseline = readinessReport?.overallReadiness || 70;
    const target = activeRoadmap.targetReadiness;

    // Linearly interpolate readiness progress based on checked milestones
    const newReadiness = Math.min(
      Math.max(
        Math.round(baseline + (completedCount / total) * (target - baseline)),
        baseline
      ),
      100
    );

    await db.roadmap.update({
      where: { id: roadmapId },
      data: {
        currentReadiness: newReadiness,
      },
    });
  }

  return { success: true, completed, completedCount, total };
}
