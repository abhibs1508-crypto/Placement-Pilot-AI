"use client";

import React, { useState } from "react";
import {
  FileSearch,
  Loader2,
  AlertTriangle,
  Award,
  BookOpen,
  ArrowRight,
  TrendingUp,
  LayoutGrid,
  CheckCircle2,
  FolderCode
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { submitReviewAction } from "@/lib/actions/projectMentor";

const parseJsonArray = (val: any): string[] => {
  if (Array.isArray(val)) return val;
  if (typeof val === "string") {
    try {
      return JSON.parse(val);
    } catch {
      return [];
    }
  }
  return [];
};

interface ProjectReviewClientProps {
  initialReviews: any[];
}

export default function ProjectReviewClient({ initialReviews }: ProjectReviewClientProps) {
  const [reviews, setReviews] = useState<any[]>(initialReviews);
  const [activeReview, setActiveReview] = useState<any | null>(null);

  // Form input states
  const [projectName, setProjectName] = useState("");
  const [techStack, setTechStack] = useState("");
  const [githubUrl, setGithubUrl] = useState("");
  const [description, setDescription] = useState("");

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!projectName || !description || !techStack) {
      setError("Please fill out Project Name, Tech Stack, and Description fields.");
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const result = await submitReviewAction(
        projectName,
        description,
        githubUrl,
        techStack
      );
      if (result.success && result.review) {
        setReviews([result.review, ...reviews]);
        setActiveReview(result.review);
        // Reset form
        setProjectName("");
        setTechStack("");
        setGithubUrl("");
        setDescription("");
      } else {
        setError(result.error || "Failed to submit project review.");
      }
    } catch (err: any) {
      setError(err.message || "Failed to trigger AI reviewer agent.");
    } finally {
      setIsLoading(false);
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 85) return "text-emerald-500";
    if (score >= 70) return "text-blue-500";
    if (score >= 50) return "text-amber-500";
    return "text-rose-500";
  };

  const getScoreBg = (score: number) => {
    if (score >= 85) return "bg-emerald-500";
    if (score >= 70) return "bg-blue-500";
    if (score >= 50) return "bg-amber-500";
    return "bg-rose-500";
  };

  return (
    <div className="space-y-8">
      
      {/* 2 Cols - Input Form vs Diagnostic Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Side: Submit Project Form (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          <Card className="border border-border/60 shadow-xs">
            <CardHeader className="pb-4">
              <CardTitle className="text-base font-bold flex items-center gap-2">
                <FolderCode className="w-5 h-5 text-primary" /> Submit Project for Audit
              </CardTitle>
              <CardDescription className="text-xs">
                Provide repository parameters to check alignment with placement benchmarks
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmitReview} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                    Project Name
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. AI Resume Analyzer"
                    value={projectName}
                    onChange={(e) => setProjectName(e.target.value)}
                    className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-xs shadow-xs placeholder:text-muted-foreground focus-visible:outline-hidden focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
                    disabled={isLoading}
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                    Tech Stack (comma separated)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Next.js, Prisma, Groq, Tailind"
                    value={techStack}
                    onChange={(e) => setTechStack(e.target.value)}
                    className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-xs shadow-xs placeholder:text-muted-foreground focus-visible:outline-hidden focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
                    disabled={isLoading}
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                    GitHub URL (optional)
                  </label>
                  <input
                    type="url"
                    placeholder="e.g. https://github.com/username/project"
                    value={githubUrl}
                    onChange={(e) => setGithubUrl(e.target.value)}
                    className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-xs shadow-xs placeholder:text-muted-foreground focus-visible:outline-hidden focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
                    disabled={isLoading}
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                    Project Description & Features
                  </label>
                  <textarea
                    placeholder="Paste your README file, project features list, or description details..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="flex min-h-[120px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-xs shadow-xs placeholder:text-muted-foreground focus-visible:outline-hidden focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 resize-none leading-relaxed"
                    disabled={isLoading}
                  />
                </div>

                {error && (
                  <div className="p-3 rounded-lg bg-rose-50 dark:bg-rose-950/20 border border-rose-100 dark:border-rose-900/40 text-xs text-rose-600 dark:text-rose-300 flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{error}</span>
                  </div>
                )}

                <Button
                  type="submit"
                  disabled={isLoading}
                  className="w-full font-bold shadow-xs py-5"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="w-4.5 h-4.5 mr-2 animate-spin" /> Analyzing Project...
                    </>
                  ) : (
                    <>
                      <FileSearch className="w-4.5 h-4.5 mr-2" /> Submit Project Review
                    </>
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>

        {/* Right Side: AI Diagnostic Review output (7 cols) */}
        <div className="lg:col-span-7">
          {activeReview ? (
            <Card className="border border-border/60 shadow-xs h-full flex flex-col justify-between animate-in fade-in duration-300">
              <CardHeader className="pb-3 border-b border-border/40">
                <CardTitle className="text-sm font-bold flex items-center gap-2">
                  <Award className="w-4.5 h-4.5 text-primary" /> Analysis: {activeReview.projectName}
                </CardTitle>
                <CardDescription className="text-xs">
                  Evaluation benchmark scores calculated out of 100
                </CardDescription>
              </CardHeader>
              <CardContent className="p-4 space-y-6 flex-grow">
                
                {/* 4 Score split gauges */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center" style={{ contentVisibility: "auto" }}>
                  
                  {/* Portfolio Score */}
                  <div className="p-3 rounded-lg bg-muted/30 border border-border/40 space-y-1">
                    <span className="text-[9px] uppercase tracking-wider text-muted-foreground block font-bold">Portfolio Score</span>
                    <span className={`text-2xl font-black font-sans block ${getScoreColor(activeReview.portfolioScore)}`}>
                      {activeReview.portfolioScore}%
                    </span>
                    <div className="w-full bg-muted h-1.5 rounded-full overflow-hidden">
                      <div className={`h-full rounded-full ${getScoreBg(activeReview.portfolioScore)}`} style={{ width: `${activeReview.portfolioScore}%` }} />
                    </div>
                  </div>

                  {/* Architecture Score */}
                  <div className="p-3 rounded-lg bg-muted/30 border border-border/40 space-y-1">
                    <span className="text-[9px] uppercase tracking-wider text-muted-foreground block font-bold">Architecture</span>
                    <span className={`text-2xl font-black font-sans block ${getScoreColor(activeReview.architectureScore)}`}>
                      {activeReview.architectureScore}%
                    </span>
                    <div className="w-full bg-muted h-1.5 rounded-full overflow-hidden">
                      <div className={`h-full rounded-full ${getScoreBg(activeReview.architectureScore)}`} style={{ width: `${activeReview.architectureScore}%` }} />
                    </div>
                  </div>

                  {/* Relevance */}
                  <div className="p-3 rounded-lg bg-muted/30 border border-border/40 space-y-1">
                    <span className="text-[9px] uppercase tracking-wider text-muted-foreground block font-bold">Industry Relevance</span>
                    <span className={`text-2xl font-black font-sans block ${getScoreColor(activeReview.industryRelevance)}`}>
                      {activeReview.industryRelevance}%
                    </span>
                    <div className="w-full bg-muted h-1.5 rounded-full overflow-hidden">
                      <div className={`h-full rounded-full ${getScoreBg(activeReview.industryRelevance)}`} style={{ width: `${activeReview.industryRelevance}%` }} />
                    </div>
                  </div>

                  {/* Impact */}
                  <div className="p-3 rounded-lg bg-muted/30 border border-border/40 space-y-1">
                    <span className="text-[9px] uppercase tracking-wider text-muted-foreground block font-bold">Resume Impact</span>
                    <span className={`text-2xl font-black font-sans block ${getScoreColor(activeReview.resumeImpact)}`}>
                      {activeReview.resumeImpact}%
                    </span>
                    <div className="w-full bg-muted h-1.5 rounded-full overflow-hidden">
                      <div className={`h-full rounded-full ${getScoreBg(activeReview.resumeImpact)}`} style={{ width: `${activeReview.resumeImpact}%` }} />
                    </div>
                  </div>

                </div>

                {/* Lists details */}
                <div className="space-y-4 pt-4 border-t border-border/30 text-xs">
                  
                  {/* Strengths */}
                  <div className="space-y-1">
                    <strong className="text-slate-800 dark:text-slate-200">Strengths:</strong>
                    <ul className="list-disc pl-4 space-y-0.5 text-muted-foreground">
                      {parseJsonArray(activeReview.strengths).map((s, idx) => <li key={idx}>{s}</li>)}
                    </ul>
                  </div>

                  {/* Weaknesses */}
                  <div className="space-y-1">
                    <strong className="text-slate-800 dark:text-slate-200">Weaknesses:</strong>
                    <ul className="list-disc pl-4 space-y-0.5 text-muted-foreground">
                      {parseJsonArray(activeReview.weaknesses).map((w, idx) => <li key={idx}>{w}</li>)}
                    </ul>
                  </div>

                  {/* Recommendations */}
                  <div className="space-y-1">
                    <strong className="text-slate-800 dark:text-slate-200">Actionable Recommendations:</strong>
                    <ul className="list-disc pl-4 space-y-0.5 text-muted-foreground">
                      {parseJsonArray(activeReview.recommendations).map((r, idx) => <li key={idx}>{r}</li>)}
                    </ul>
                  </div>

                </div>

              </CardContent>
            </Card>
          ) : (
            <div className="h-full flex items-center justify-center p-12 border border-dashed border-border/80 rounded-xl text-center space-y-2">
              <div className="space-y-1.5 max-w-sm">
                <Award className="w-10 h-10 text-muted-foreground/60 mx-auto" />
                <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200">AI Diagnostic Report</h4>
                <p className="text-[11px] text-muted-foreground">
                  Submit your project details on the left, or select an audited project from the list below to review architecture quality indices.
                </p>
              </div>
            </div>
          )}
        </div>

      </div>

      {/* Historical List */}
      {reviews.length > 0 && (
        <Card className="border border-border/60 shadow-xs">
          <CardHeader className="pb-3 border-b border-border/40">
            <CardTitle className="text-sm font-bold flex items-center gap-2">
              <BookOpen className="w-4.5 h-4.5 text-primary" /> Past Portfolio Evaluations
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-border/40">
              {reviews.map((r) => (
                <button
                  key={r.id}
                  onClick={() => setActiveReview(r)}
                  className={`w-full text-left p-4.5 hover:bg-muted/30 transition-colors flex justify-between items-center text-xs ${
                    activeReview?.id === r.id ? "bg-muted/40 font-bold" : ""
                  }`}
                >
                  <div className="space-y-1 truncate pr-2">
                    <p className="font-semibold text-slate-800 dark:text-slate-200 truncate">{r.projectName}</p>
                    <p className="text-[10px] text-muted-foreground">
                      Stack: {r.techStack} • Audited: {new Date(r.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <span className={`font-bold shrink-0 text-sm ${getScoreColor(r.portfolioScore)}`}>
                    {r.portfolioScore}%
                  </span>
                </button>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

    </div>
  );
}
