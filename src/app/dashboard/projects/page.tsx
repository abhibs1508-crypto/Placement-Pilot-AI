export const dynamic = "force-dynamic";

import React from "react";
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import {
  FolderCode,
  Github,
  Award,
  Sparkles,
  TrendingUp,
  FileSearch,
  ArrowRight,
  ShieldCheck,
  Code
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { getPortfolioReviews, getGithubProfileWithAnalyses } from "@/lib/services/projectMentor";
import { getUserResumes } from "@/lib/services/resume";

export default async function ProjectsDashboardPage() {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/login");
  }

  const userId = session.user.id;

  // Fetch data
  const [reviews, githubData, resumes] = await Promise.all([
    getPortfolioReviews(userId),
    getGithubProfileWithAnalyses(userId),
    getUserResumes(userId),
  ]);

  const activeResume = resumes.find((r) => r.status === "ACTIVE");

  // Calculate averages
  const avgPortfolioScore = reviews.length > 0
    ? Math.round(reviews.reduce((sum, r) => sum + r.portfolioScore, 0) / reviews.length)
    : 0;

  const githubAnalysis = githubData?.analyses?.[0] || null;
  const githubScore = githubAnalysis?.portfolioScore || 0;

  return (
    <div className="space-y-6">
      
      {/* 4 Cards Grid - Overall metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4" style={{ contentVisibility: "auto" }}>
        
        {/* Total Reviewed Projects */}
        <Card className="border border-border/60 shadow-xs">
          <CardHeader className="pb-2">
            <CardDescription className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Reviewed Projects</CardDescription>
            <CardTitle className="text-3xl font-black font-sans mt-1">{reviews.length}</CardTitle>
          </CardHeader>
          <CardContent className="text-[11px] text-muted-foreground font-semibold flex items-center gap-1">
            <FolderCode className="w-3.5 h-3.5 text-primary" /> Submitted for AI diagnostic review
          </CardContent>
        </Card>

        {/* Portfolio Average Score */}
        <Card className="border border-border/60 shadow-xs">
          <CardHeader className="pb-2">
            <CardDescription className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Avg Code Rating</CardDescription>
            <CardTitle className="text-3xl font-black font-sans mt-1 text-primary">{avgPortfolioScore}%</CardTitle>
          </CardHeader>
          <CardContent className="text-[11px] text-muted-foreground font-semibold flex items-center gap-1">
            <Award className="w-3.5 h-3.5 text-primary" /> Recruiter-appeal quality index
          </CardContent>
        </Card>

        {/* GitHub Audit Status */}
        <Card className="border border-border/60 shadow-xs">
          <CardHeader className="pb-2">
            <CardDescription className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">GitHub Health Score</CardDescription>
            <CardTitle className="text-3xl font-black font-sans mt-1 text-primary">{githubScore > 0 ? `${githubScore}%` : "N/A"}</CardTitle>
          </CardHeader>
          <CardContent className="text-[11px] text-muted-foreground font-semibold flex items-center gap-1">
            <Github className="w-3.5 h-3.5 text-primary" /> {githubData ? `@${githubData.username} synced` : "No profile audited yet"}
          </CardContent>
        </Card>

        {/* Active Resume status */}
        <Card className="border border-border/60 shadow-xs">
          <CardHeader className="pb-2">
            <CardDescription className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Portfolio Base Resume</CardDescription>
            <CardTitle className="text-sm font-bold truncate mt-2">
              {activeResume ? activeResume.fileName : "No Active Resume"}
            </CardTitle>
          </CardHeader>
          <CardContent className="text-[11px] text-muted-foreground font-semibold flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5 text-primary" /> Feeds career goal context
          </CardContent>
        </Card>

      </div>

      {/* Main Grid content split (Dashboard workspace) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Side: Historical Reviews & Quick link cards (8 cols) */}
        <div className="lg:col-span-8 space-y-6">
          <Card className="border border-border/60 shadow-xs">
            <CardHeader className="pb-3 border-b border-border/40 flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-sm font-bold flex items-center gap-2">
                  <FileSearch className="w-4.5 h-4.5 text-primary" /> Submitted Portfolio Project Reviews
                </CardTitle>
                <CardDescription className="text-xs">
                  Recruiter appeal, code architecture, and scalability grades
                </CardDescription>
              </div>
              <Button asChild size="sm" className="font-bold text-[10px] h-8 shadow-xs">
                <Link href="/dashboard/projects/review">Review Project</Link>
              </Button>
            </CardHeader>
            <CardContent className="p-0">
              {reviews.length === 0 ? (
                <div className="p-8 text-center text-xs text-muted-foreground italic">
                  No projects submitted for code review yet. Click "Review Project" above to submit one.
                </div>
              ) : (
                <div className="divide-y divide-border/40">
                  {reviews.map((r) => (
                    <div key={r.id} className="p-4 flex items-center justify-between text-xs hover:bg-muted/15 transition-colors">
                      <div className="space-y-1 pr-2 truncate">
                        <p className="font-semibold text-slate-800 dark:text-slate-200 truncate">{r.projectName}</p>
                        <div className="flex items-center gap-3 text-[10px] text-muted-foreground font-medium">
                          <span className="bg-muted px-1.5 py-0.5 rounded">Stack: {r.techStack}</span>
                          <span>{new Date(r.createdAt).toLocaleDateString()}</span>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-4 shrink-0 font-bold">
                        <div className="text-center pr-3 border-r border-border/60">
                          <span className="text-[9px] uppercase tracking-wider text-muted-foreground block font-bold">Rating</span>
                          <span className="text-primary text-sm font-black">{r.portfolioScore}%</span>
                        </div>
                        <div className="text-center">
                          <span className="text-[9px] uppercase tracking-wider text-muted-foreground block font-bold">Impact</span>
                          <span className="text-emerald-500 text-sm font-black">{r.resumeImpact}%</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right Side: Quick Action Navigator cards (4 cols) */}
        <div className="lg:col-span-4 space-y-6">
          <Card className="border border-border/60 shadow-xs h-full flex flex-col justify-between">
            <CardHeader className="pb-3 border-b border-border/40">
              <CardTitle className="text-sm font-bold flex items-center gap-2">
                <Sparkles className="w-4.5 h-4.5 text-primary" /> Project Mentorship Tools
              </CardTitle>
            </CardHeader>
            <CardContent className="p-3 space-y-3.5">
              
              {/* Recommendations */}
              <Link href="/dashboard/projects/recommendations" className="block p-3 rounded-lg border border-border/60 hover:bg-muted/40 transition-colors space-y-1">
                <span className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center justify-between">
                  Target Recommendations <ArrowRight className="w-3.5 h-3.5 text-primary" />
                </span>
                <p className="text-[10px] text-muted-foreground">
                  Get Beginner, Intermediate, and Advanced project suggestions matching your skills gaps.
                </p>
              </Link>

              {/* GitHub Analyzer */}
              <Link href="/dashboard/projects/github" className="block p-3 rounded-lg border border-border/60 hover:bg-muted/40 transition-colors space-y-1">
                <span className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center justify-between">
                  GitHub Profile Audit <ArrowRight className="w-3.5 h-3.5 text-primary" />
                </span>
                <p className="text-[10px] text-muted-foreground">
                  Audit README standard, repository variety, and tech stack coverage statistics.
                </p>
              </Link>

            </CardContent>
          </Card>
        </div>

      </div>

    </div>
  );
}
