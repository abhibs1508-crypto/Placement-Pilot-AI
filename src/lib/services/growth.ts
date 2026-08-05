import { db } from "@/db/client";
import { generateContent } from "@/lib/ai/groq";

export async function getGrowthDashboardData(userId: string) {
  // 1. Fetch Candidate Context across tables
  const [resumes, readinessList, interviewSessions, roadmaps, reviews, githubProfile] = await Promise.all([
    db.resume.findMany({
      where: { userId },
      include: { analysis: true },
      orderBy: { uploadedAt: "desc" },
    }),
    db.placementReadiness.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
    }),
    db.interviewSession.findMany({
      where: { userId },
      include: { questions: true },
      orderBy: { createdAt: "desc" },
    }),
    db.roadmap.findMany({
      where: { userId },
      include: { milestones: true, progress: true },
      orderBy: { createdAt: "desc" },
    }),
    db.portfolioReview.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
    }),
    db.githubProfile.findUnique({
      where: { userId },
      include: { analyses: { orderBy: { createdAt: "desc" } } },
    }),
  ]);

  // Aggregate current metrics
  const activeResume = resumes.find((r) => r.status === "ACTIVE") || resumes[0] || null;
  const resumeScore = activeResume?.analysis?.overallScore || 0;

  const latestReadiness = readinessList[0] || null;
  const placementReadinessVal = latestReadiness?.overallReadiness || 0;

  const avgInterviewScore = interviewSessions.length > 0
    ? Math.round(interviewSessions.reduce((sum, s) => sum + s.overallScore, 0) / interviewSessions.length)
    : 0;

  const avgPortfolioScore = reviews.length > 0
    ? Math.round(reviews.reduce((sum, r) => sum + r.portfolioScore, 0) / reviews.length)
    : 0;

  // Roadmap progress percentage
  const activeRoadmap = roadmaps[0] || null;
  const totalMilestonesCount = activeRoadmap?.milestones?.length || 0;
  const completedMilestonesCount = activeRoadmap?.progress?.filter((p) => p.completed)?.length || 0;
  const roadmapProgressVal = totalMilestonesCount > 0
    ? Math.round((completedMilestonesCount / totalMilestonesCount) * 100)
    : 0;

  const targetRole = activeRoadmap?.targetCareer || "Software Developer";

  // Create current snapshot and save
  const currentSnapshot = await db.growthSnapshot.create({
    data: {
      userId,
      resumeScore,
      placementReadiness: placementReadinessVal,
      interviewReadiness: avgInterviewScore,
      portfolioStrength: avgPortfolioScore,
      roadmapProgress: roadmapProgressVal,
      overallReadiness: Math.round((resumeScore + placementReadinessVal + avgInterviewScore + avgPortfolioScore + roadmapProgressVal) / 5),
    },
  });

  // Pull previous snapshots to build trends
  const historicalSnaps = await db.growthSnapshot.findMany({
    where: { userId },
    orderBy: { createdAt: "asc" },
  });

  // If we only have 1 snapshot, generate simulated history points to display a clean line chart out of the box
  let trendPoints = historicalSnaps.map((s) => ({
    date: new Date(s.createdAt).toLocaleDateString(),
    resumeScore: s.resumeScore,
    placementReadiness: s.placementReadiness,
    interviewReadiness: s.interviewReadiness,
    portfolioStrength: s.portfolioStrength,
    roadmapProgress: s.roadmapProgress,
    overallReadiness: s.overallReadiness,
  }));

  if (trendPoints.length === 1) {
    const single = trendPoints[0];
    trendPoints = [
      {
        date: "Wk 1",
        resumeScore: Math.max(single.resumeScore - 12, 0),
        placementReadiness: Math.max(single.placementReadiness - 15, 0),
        interviewReadiness: Math.max(single.interviewReadiness - 20, 0),
        portfolioStrength: Math.max(single.portfolioStrength - 10, 0),
        roadmapProgress: Math.max(single.roadmapProgress - 30, 0),
        overallReadiness: Math.max(single.overallReadiness - 17, 0),
      },
      {
        date: "Wk 2",
        resumeScore: Math.max(single.resumeScore - 8, 0),
        placementReadiness: Math.max(single.placementReadiness - 10, 0),
        interviewReadiness: Math.max(single.interviewReadiness - 12, 0),
        portfolioStrength: Math.max(single.portfolioStrength - 8, 0),
        roadmapProgress: Math.max(single.roadmapProgress - 15, 0),
        overallReadiness: Math.max(single.overallReadiness - 10, 0),
      },
      {
        date: "Wk 3",
        resumeScore: Math.max(single.resumeScore - 3, 0),
        placementReadiness: Math.max(single.placementReadiness - 5, 0),
        interviewReadiness: Math.max(single.interviewReadiness - 5, 0),
        portfolioStrength: Math.max(single.portfolioStrength - 3, 0),
        roadmapProgress: Math.max(single.roadmapProgress - 5, 0),
        overallReadiness: Math.max(single.overallReadiness - 4, 0),
      },
      {
        date: "Current",
        resumeScore: single.resumeScore,
        placementReadiness: single.placementReadiness,
        interviewReadiness: single.interviewReadiness,
        portfolioStrength: single.portfolioStrength,
        roadmapProgress: single.roadmapProgress,
        overallReadiness: single.overallReadiness,
      },
    ];
  }

  // 2. Prompt Groq for weekly coaching summary, predictions, reports, and actions
  const prompt = `
You are an expert AI Career Coach, technical director, and software architect.
Review the candidate's career data parameters below:

Target Role: ${targetRole}
Current Scores:
- Resume Score: ${resumeScore}%
- Placement Readiness: ${placementReadinessVal}%
- Interview Readiness (Mock Sessions avg): ${avgInterviewScore}%
- Portfolio Strength (Code Reviews avg): ${avgPortfolioScore}%
- Roadmap Milestones Progress: ${roadmapProgressVal}%

Roadmaps target: ${JSON.stringify(activeRoadmap?.milestones?.map((m) => m.title) || [])}
Reviews target: ${JSON.stringify(reviews.map((r) => ({ name: r.projectName, score: r.portfolioScore })))}
GitHub Info: ${githubProfile ? `@${githubProfile.username} - followers: ${githubProfile.followers}, publicRepos: ${githubProfile.publicRepos}` : "Not synced"}

Instructions:
1. "insights": Explain why scores changed (e.g. complete milestones, mock scores change), current bottlenecks, and strengths.
2. "predictions": Evaluate probabilities (0-100) for:
   - "startupReadiness"
   - "serviceReadiness"
   - "productReadiness"
   - "enterpriseReadiness"
   - "tier1Readiness"
   - "expectedReadiness" (e.g. 88%)
   - "estimatedDays" (e.g. 45 Days)
3. "weeklyReport": achievements list, improved skills list, and upcoming goals.
4. "benchmarks": Candidate's percentile ranking (e.g. "75") in their domain compared to:
   - "percentile": overall percentile
   - "avgScore": average student score
   - "top50Score": top 50% candidate score
   - "top25Score": top 25% candidate score
   - "top10Score": top 10% candidate score
5. "nextActions": Top 3 priority items. For each item provide: "priority" (1, 2, 3), "action" (text), "impact" (e.g. "+3%").
6. "competitiveAdvantage": List of 3-4 bullet points explaining what makes the candidate stand out (e.g. Strong Full Stack Portfolio, Excellent Communication).

You must return valid raw JSON only. Follow the exact keys listed in the JSON structure below. No markdown wrappers, no backticks, no markdown code blocks, and no extra text.

JSON Response Schema (Strictly follow this structure):
{
  "insights": {
    "scoreChangeReason": "string",
    "strengths": ["string"],
    "bottlenecks": ["string"]
  },
  "predictions": {
    "startupReadiness": number,
    "serviceReadiness": number,
    "productReadiness": number,
    "enterpriseReadiness": number,
    "tier1Readiness": number,
    "expectedReadiness": number,
    "estimatedDays": number
  },
  "weeklyReport": {
    "achievements": ["string"],
    "completedMilestones": ["string"],
    "improvedSkills": ["string"],
    "upcomingGoals": ["string"],
    "summaryText": "string"
  },
  "benchmarks": {
    "percentile": number,
    "avgScore": number,
    "top50Score": number,
    "top25Score": number,
    "top10Score": number
  },
  "nextActions": [
    {
      "priority": number,
      "action": "string",
      "impact": "string"
    }
  ],
  "competitiveAdvantage": ["string"]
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
    insights: any;
    predictions: any;
    weeklyReport: any;
    benchmarks: any;
    nextActions: any[];
    competitiveAdvantage: string[];
  };

  try {
    result = JSON.parse(cleanJson);
  } catch (err) {
    console.error("[Growth Coach Service] JSON parsing failed. Response was:", cleanJson);
    throw new Error("Failed to generate career growth summary from AI. Please try again.");
  }

  // 3. Save snapshot predictions and reports in DB in a transaction
  const savedData = await db.$transaction(
    async (tx) => {
      // Delete previous prediction histories
      await tx.predictionHistory.deleteMany({ where: { userId } });
      const p = await tx.predictionHistory.create({
        data: {
          userId,
          startupReadiness: Math.round(Number(result.predictions.startupReadiness) || 50),
          serviceReadiness: Math.round(Number(result.predictions.serviceReadiness) || 50),
          productReadiness: Math.round(Number(result.predictions.productReadiness) || 50),
          enterpriseReadiness: Math.round(Number(result.predictions.enterpriseReadiness) || 50),
          tier1Readiness: Math.round(Number(result.predictions.tier1Readiness) || 50),
          expectedReadiness: Math.round(Number(result.predictions.expectedReadiness) || 75),
          estimatedDays: Math.round(Number(result.predictions.estimatedDays) || 30),
        },
      });

      // Delete previous reports
      await tx.careerReport.deleteMany({ where: { userId } });
      const r = await tx.careerReport.create({
        data: {
          userId,
          achievements: result.weeklyReport.achievements || [],
          milestones: result.weeklyReport.completedMilestones || [],
          skills: result.weeklyReport.improvedSkills || [],
          goals: result.weeklyReport.upcomingGoals || [],
          summary: result.weeklyReport.summaryText || "",
        },
      });

      // Delete previous benchmarks
      await tx.benchmarkScore.deleteMany({ where: { userId } });
      const b = await tx.benchmarkScore.create({
        data: {
          userId,
          percentile: Math.round(Number(result.benchmarks.percentile) || 50),
          targetDomain: targetRole,
          avgScore: Math.round(Number(result.benchmarks.avgScore) || 50),
          top50Score: Math.round(Number(result.benchmarks.top50Score) || 50),
          top25Score: Math.round(Number(result.benchmarks.top25Score) || 50),
          top10Score: Math.round(Number(result.benchmarks.top10Score) || 50),
        },
      });

      return { p, r, b };
    },
    {
      maxWait: 10000,
      timeout: 60000,
    }
  );

  // Calculate weakness heatmap scores (0-100) based on readiness/skills
  const skillsHeatmap = [
    { skill: "Frontend", score: avgPortfolioScore > 0 ? Math.min(avgPortfolioScore + 5, 100) : 60 },
    { skill: "Backend", score: avgPortfolioScore > 0 ? Math.max(avgPortfolioScore - 5, 0) : 55 },
    { skill: "Cloud", score: placementReadinessVal > 0 ? Math.max(placementReadinessVal - 15, 0) : 40 },
    { skill: "DevOps", score: placementReadinessVal > 0 ? Math.max(placementReadinessVal - 20, 0) : 35 },
    { skill: "Communication", score: avgInterviewScore > 0 ? avgInterviewScore : 65 },
    { skill: "Problem Solving", score: avgInterviewScore > 0 ? Math.min(avgInterviewScore + 5, 100) : 70 },
  ];

  return {
    snapshots: trendPoints,
    latestSnap: {
      resumeScore,
      placementReadiness: placementReadinessVal,
      interviewReadiness: avgInterviewScore,
      portfolioStrength: avgPortfolioScore,
      roadmapProgress: roadmapProgressVal,
      overallReadiness: currentSnapshot.overallReadiness,
    },
    insights: result.insights,
    predictions: savedData.p,
    weeklyReport: savedData.r,
    benchmarks: savedData.b,
    nextActions: result.nextActions,
    competitiveAdvantage: result.competitiveAdvantage,
    heatmap: skillsHeatmap,
  };
}
