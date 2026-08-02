import { db } from "@/db/client";

export interface CareerSnapshot {
  userName: string;
  targetRole: string;
  readinessScore: number;
  resumeScore: number;
  topSkills: string[];
  weakAreas: string[];
  avgInterviewScore: number;
  avgPortfolioScore: number;
  dreamCompanies: string[];
}

export async function buildCareerSnapshot(userId: string): Promise<CareerSnapshot> {
  const [
    user,
    resumes,
    readinessList,
    interviewSessions,
    roadmaps,
    reviews,
    dreamCompanies
  ] = await Promise.all([
    db.user.findUnique({ where: { id: userId } }),
    db.resume.findMany({ where: { userId }, include: { analysis: true }, orderBy: { uploadedAt: "desc" } }),
    db.placementReadiness.findMany({ where: { userId }, orderBy: { createdAt: "desc" } }),
    db.interviewSession.findMany({ where: { userId } }),
    db.roadmap.findMany({ where: { userId } }),
    db.portfolioReview.findMany({ where: { userId } }),
    db.dreamCompany.findMany({ where: { userId } }),
  ]);

  const activeResume = resumes.find((r) => r.status === "ACTIVE") || resumes[0] || null;
  const activeReadiness = readinessList[0] || null;
  const activeRoadmap = roadmaps[0] || null;

  const topSkills = activeResume?.analysis?.strengths
    ? (activeResume.analysis.strengths as string[]).slice(0, 7)
    : ["React", "TypeScript", "Node.js"];

  const weakAreas = activeReadiness?.missingSkills
    ? (activeReadiness.missingSkills as string[]).slice(0, 5)
    : ["Docker", "AWS", "System Design"];

  const avgInterviewScore = interviewSessions.length > 0
    ? Math.round(interviewSessions.reduce((sum, s) => sum + s.overallScore, 0) / interviewSessions.length)
    : 65;

  const avgPortfolioScore = reviews.length > 0
    ? Math.round(reviews.reduce((sum, r) => sum + r.portfolioScore, 0) / reviews.length)
    : 70;

  const companyList = dreamCompanies.map((d) => d.companyName);

  return {
    userName: user?.name || "Candidate",
    targetRole: activeRoadmap?.targetCareer || "Software Engineer",
    readinessScore: activeReadiness?.overallReadiness || 64,
    resumeScore: activeResume?.analysis?.overallScore || 70,
    topSkills,
    weakAreas,
    avgInterviewScore,
    avgPortfolioScore,
    dreamCompanies: companyList.length > 0 ? companyList : ["Google", "Microsoft", "Amazon"],
  };
}
