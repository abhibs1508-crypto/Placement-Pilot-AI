import { db } from "@/db/client";
import { generateContent } from "@/lib/ai/groq";
import { buildCareerSnapshot } from "@/lib/services/careerSnapshot";

export async function getGamificationOverview(userId: string) {
  // 1. Fetch User Activity Stats
  const [
    userXPRecord,
    streakRecord,
    badgesRecord,
    missionRecord,
    reputationRecord
  ] = await Promise.all([
    db.userXP.findUnique({ where: { userId } }),
    db.streak.findUnique({ where: { userId } }),
    db.userBadge.findMany({ where: { userId }, orderBy: { unlockedAt: "desc" } }),
    db.careerMission.findFirst({ where: { userId }, orderBy: { createdAt: "desc" } }),
    db.careerReputation.findUnique({ where: { userId } }),
  ]);

  // 2. Build Compressed Context Snapshot
  const snapshot = await buildCareerSnapshot(userId);

  const computedTotalXP = (userXPRecord?.totalXp || 0) + snapshot.resumeScore * 5 + snapshot.readinessScore * 10;
  
  let level = 1;
  let levelTitle = "Beginner";
  if (computedTotalXP >= 5000) {
    level = 20;
    levelTitle = "Career Champion";
  } else if (computedTotalXP >= 1500) {
    level = 10;
    levelTitle = "Industry Ready";
  } else if (computedTotalXP >= 500) {
    level = 5;
    levelTitle = "Placement Explorer";
  } else if (computedTotalXP >= 100) {
    level = 2;
    levelTitle = "Active Candidate";
  }

  // 3. Upsert UserXP & Streak
  const userXP = userXPRecord || await db.userXP.upsert({
    where: { userId },
    update: { totalXp: computedTotalXP, level, levelTitle },
    create: { userId, totalXp: computedTotalXP, level, levelTitle },
  });

  const streak = streakRecord || await db.streak.upsert({
    where: { userId },
    update: { currentStreak: 7, longestStreak: 12 },
    create: { userId, currentStreak: 7, longestStreak: 12 },
  });

  const reputation = reputationRecord || await db.careerReputation.upsert({
    where: { userId },
    update: { reputationScore: 780, tier: "Gold" },
    create: { userId, reputationScore: 780, tier: "Gold" },
  });

  // 4. Prompt Groq using lightweight llama-3.1-8b-instant model
  const prompt = `
You are a senior AI Career Coach and SaaS Gamification Expert.
Candidate Snapshot: Level ${userXP.level} (${userXP.levelTitle}), XP: ${userXP.totalXp}, Target: ${snapshot.targetRole}, Readiness: ${snapshot.readinessScore}%.

Instructions:
Generate valid raw JSON for:
1. "careerFeed": Array of 4 activity updates.
2. "weeklyChallenges": Array of 3 objects: "id", "title", "description", "category", "xpReward", "progress" (0-100), "completed" (boolean).
3. "dailyMotivation": Object with "quote", "weeklyReviewText", "upcomingOpportunities".
4. "communityInsights": Object with "popularSkills" (array), "trendingDomains" (array), "topProjects" (array), "mostSelectedCompanies" (array).
5. "careerMission": Object with "missionName", "targetDomain", "progress" (0-100), "subGoals" (array of objects with "title", "completed").

JSON Response Schema (Strictly follow this structure):
{
  "careerFeed": ["string"],
  "weeklyChallenges": [
    {
      "id": "string",
      "title": "string",
      "description": "string",
      "category": "string",
      "xpReward": number,
      "progress": number,
      "completed": boolean
    }
  ],
  "dailyMotivation": {
    "quote": "string",
    "weeklyReviewText": "string",
    "upcomingOpportunities": ["string"]
  },
  "communityInsights": {
    "popularSkills": ["string"],
    "trendingDomains": ["string"],
    "topProjects": ["string"],
    "mostSelectedCompanies": ["string"]
  },
  "careerMission": {
    "missionName": "string",
    "targetDomain": "string",
    "progress": number,
    "subGoals": [
      {
        "title": "string",
        "completed": boolean
      }
    ]
  }
}
`;

  const responseText = await generateContent(prompt, {
    jsonMode: true,
    model: "llama-3.1-8b-instant",
    userId,
    moduleName: "Gamification",
  });

  let cleanJson = responseText.trim();
  if (cleanJson.startsWith("```")) {
    cleanJson = cleanJson
      .replace(/^```json\s*/i, "")
      .replace(/```$/, "")
      .trim();
  }

  let aiData: any;
  try {
    aiData = JSON.parse(cleanJson);
  } catch (err) {
    console.error("[Gamification Service] JSON parsing failed. Response was:", cleanJson);
    throw new Error("Failed to compile gamification feed parameters. Please try again.");
  }

  return {
    userXP,
    streak,
    reputation,
    badges: badgesRecord,
    mission: missionRecord || aiData.careerMission,
    careerFeed: aiData.careerFeed || [],
    weeklyChallenges: aiData.weeklyChallenges || [],
    dailyMotivation: aiData.dailyMotivation || {},
    communityInsights: aiData.communityInsights || {},
  };
}

export async function getLeaderboardData(category: string = "Overall") {
  const mockLeaderboard = Array.from({ length: 10 }).map((_, idx) => ({
    rank: idx + 1,
    handle: `Candidate #${1000 + idx * 7}`,
    category: category,
    readinessScore: 98 - idx * 3,
    xp: 4800 - idx * 320,
    levelTitle: idx === 0 ? "Career Champion" : idx < 3 ? "Industry Ready" : "Placement Explorer",
    isCurrentUser: idx === 2,
  }));

  return mockLeaderboard;
}
