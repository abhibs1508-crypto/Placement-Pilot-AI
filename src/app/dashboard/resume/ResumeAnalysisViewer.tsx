"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle, AlertTriangle, Sparkles, Loader2, Award, ListChecks, CheckCircle2, XCircle, ArrowUpRight, Lightbulb } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { analyzeResumeAction } from "@/lib/actions/analysis";

interface Analysis {
  id: string;
  atsScore: number;
  skillScore: number;
  grammarScore: number;
  overallScore: number;
  strengths: any; // Json array
  weaknesses: any; // Json array
  suggestions: any; // Json array
  analysisStatus: "PENDING" | "ANALYZING" | "COMPLETED" | "FAILED";
  textError: string | null;
  analyzedAt: Date | null;
}

interface Resume {
  id: string;
  fileName: string;
  fileUrl: string;
  fileSize: number;
  version: number;
  status: "ACTIVE" | "ARCHIVED";
  resumeText: string | null;
  textExtractionStatus: "PENDING" | "SUCCESS" | "FAILED";
  textExtractionError: string | null;
  extractedAt: Date | null;
  analysis: Analysis | null;
}

interface ResumeAnalysisViewerProps {
  activeResume: Resume;
}

export default function ResumeAnalysisViewer({ activeResume }: ResumeAnalysisViewerProps) {
  const router = useRouter();
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const analysis = activeResume.analysis;

  const handleStartAnalysis = async () => {
    setIsAnalyzing(true);
    setError(null);

    try {
      const response = await analyzeResumeAction(activeResume.id);
      if (!response.success) {
        setError(response.error || "Failed to complete resume analysis.");
      } else {
        router.refresh();
        // Force a brief page reload to refresh SSR inclusion tags
        setTimeout(() => {
          window.location.reload();
        }, 1000);
      }
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred during resume analysis.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const formatDate = (date: Date | null) => {
    if (!date) return "";
    return new Date(date).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return "bg-success";
    if (score >= 60) return "bg-warning";
    return "bg-danger";
  };

  const getScoreTextColor = (score: number) => {
    if (score >= 80) return "text-success";
    if (score >= 60) return "text-warning";
    return "text-danger";
  };

  const parseJsonArray = (jsonVal: any): string[] => {
    if (!jsonVal) return [];
    if (Array.isArray(jsonVal)) return jsonVal;
    try {
      return JSON.parse(jsonVal);
    } catch {
      return [];
    }
  };

  // -------------------------------------------------------------
  // 1. Initial State: NO ANALYSIS EXISTS OR PENDING
  // -------------------------------------------------------------
  if (!analysis || analysis.analysisStatus === "PENDING") {
    return (
      <Card className="border border-dashed border-primary/40 bg-primary/5 shadow-xs overflow-hidden">
        <CardContent className="p-8 text-center space-y-6">
          <div className="p-4 rounded-full bg-primary/10 text-primary w-fit mx-auto scale-105 animate-pulse">
            <Sparkles className="w-8 h-8" />
          </div>
          <div className="space-y-2 max-w-md mx-auto">
            <h3 className="font-heading text-lg font-bold text-slate-800 dark:text-slate-200">
              Optimize Resume with AI
            </h3>
            <p className="text-xs text-muted-foreground leading-normal">
              Run our Groq-backed optimization engine to scan your resume text, compute ATS scores, evaluate skills coverage, and retrieve detailed bullet points.
            </p>
          </div>
          {error && (
            <div className="flex items-center gap-2 p-3 text-xs bg-danger/10 border border-danger/30 text-danger rounded-lg max-w-sm mx-auto text-left">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}
          <Button
            size="default"
            className="font-semibold shadow-xs"
            onClick={handleStartAnalysis}
            disabled={isAnalyzing || activeResume.textExtractionStatus !== "SUCCESS"}
          >
            {isAnalyzing ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" /> Analyzing Document...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 mr-2" /> Start AI Analysis
              </>
            )}
          </Button>
          {activeResume.textExtractionStatus !== "SUCCESS" && (
            <p className="text-[10px] text-danger font-medium leading-none">
              Requires a successfully uploaded and parsed PDF document first.
            </p>
          )}
        </CardContent>
      </Card>
    );
  }

  // -------------------------------------------------------------
  // 2. Active State: ANALYZING SPINNER
  // -------------------------------------------------------------
  if (analysis.analysisStatus === "ANALYZING" || isAnalyzing) {
    return (
      <Card className="border border-border/60 bg-muted/10 shadow-xs">
        <CardContent className="p-12 text-center space-y-4">
          <Loader2 className="w-10 h-10 text-primary mx-auto animate-spin" />
          <div className="space-y-1">
            <h4 className="font-heading text-base font-bold text-slate-800 dark:text-slate-200">
              Analyzing Resume Content...
            </h4>
            <p className="text-xs text-muted-foreground max-w-xs mx-auto">
              Our Groq parser is evaluating formatting, structure, and technical alignments. This might take up to 10 seconds.
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  // -------------------------------------------------------------
  // 3. Failed State: ERROR LOG
  // -------------------------------------------------------------
  if (analysis.analysisStatus === "FAILED") {
    return (
      <Card className="border border-danger/30 bg-danger/5 shadow-xs">
        <CardContent className="p-8 text-center space-y-5">
          <div className="p-3.5 rounded-full bg-danger/10 text-danger w-fit mx-auto">
            <XCircle className="w-8 h-8" />
          </div>
          <div className="space-y-2 max-w-md mx-auto">
            <h3 className="font-heading text-base font-bold text-danger uppercase tracking-wider">
              Analysis Pipeline Failed
            </h3>
            <p className="text-xs text-muted-foreground leading-relaxed">
              {analysis.textError || "Failed to communicate with Groq API."}
            </p>
          </div>
          {error && (
            <div className="flex items-center gap-2 p-3 text-xs bg-danger/10 border border-danger/30 text-danger rounded-lg max-w-sm mx-auto text-left">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}
          <Button
            variant="outline"
            size="sm"
            className="font-semibold border-danger/30 text-danger hover:bg-danger/10"
            onClick={handleStartAnalysis}
            disabled={isAnalyzing}
          >
            <Sparkles className="w-4 h-4 mr-2" /> Retry AI Analysis
          </Button>
        </CardContent>
      </Card>
    );
  }

  // -------------------------------------------------------------
  // 4. Completed State: DISPLAY DASHBOARD
  // -------------------------------------------------------------
  const strengths = parseJsonArray(analysis.strengths);
  const weaknesses = parseJsonArray(analysis.weaknesses);
  const suggestions = parseJsonArray(analysis.suggestions);

  return (
    <div className="space-y-6">
      {/* Overview Card */}
      <Card className="shadow-xs">
        <CardHeader className="pb-4 border-b border-border/40 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <CardTitle className="text-lg flex items-center gap-2">
              <Award className="w-5 h-5 text-primary" /> AI Analysis Metrics
            </CardTitle>
            <CardDescription className="text-xs">
              Extracted on: {formatDate(analysis.analyzedAt)}
            </CardDescription>
          </div>
          <Button
            size="sm"
            variant="outline"
            className="font-semibold shadow-xs flex items-center gap-1.5"
            onClick={handleStartAnalysis}
            disabled={isAnalyzing}
          >
            <Sparkles className="w-4 h-4" /> Re-analyze Resume
          </Button>
        </CardHeader>
        <CardContent className="pt-6">
          {/* 4 Score Cards Grid */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {/* 1. Overall Score */}
            <div className="p-4 rounded-xl border border-border/60 bg-primary/5 flex flex-col justify-between space-y-3">
              <div className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Overall Score</div>
              <div className="flex items-baseline gap-1">
                <span className="text-3xl font-black text-primary font-sans">{analysis.overallScore}</span>
                <span className="text-xs font-bold text-muted-foreground">/100</span>
              </div>
              <div className="w-full bg-muted h-2 rounded-full overflow-hidden">
                <div className="bg-primary h-full transition-all duration-500" style={{ width: `${analysis.overallScore}%` }} />
              </div>
            </div>

            {/* 2. ATS Score */}
            <div className="p-4 rounded-xl border border-border/60 bg-success/5 flex flex-col justify-between space-y-3">
              <div className="text-xs font-bold text-muted-foreground uppercase tracking-wider">ATS Score</div>
              <div className="flex items-baseline gap-1">
                <span className={`text-3xl font-black font-sans ${getScoreTextColor(analysis.atsScore)}`}>{analysis.atsScore}</span>
                <span className="text-xs font-bold text-muted-foreground">/100</span>
              </div>
              <div className="w-full bg-muted h-2 rounded-full overflow-hidden">
                <div className={`${getScoreColor(analysis.atsScore)} h-full transition-all duration-500`} style={{ width: `${analysis.atsScore}%` }} />
              </div>
            </div>

            {/* 3. Skill Score */}
            <div className="p-4 rounded-xl border border-border/60 bg-blue-500/5 flex flex-col justify-between space-y-3">
              <div className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Skill Score</div>
              <div className="flex items-baseline gap-1">
                <span className={`text-3xl font-black font-sans ${getScoreTextColor(analysis.skillScore)}`}>{analysis.skillScore}</span>
                <span className="text-xs font-bold text-muted-foreground">/100</span>
              </div>
              <div className="w-full bg-muted h-2 rounded-full overflow-hidden">
                <div className={`${getScoreColor(analysis.skillScore)} h-full transition-all duration-500`} style={{ width: `${analysis.skillScore}%` }} />
              </div>
            </div>

            {/* 4. Grammar Score */}
            <div className="p-4 rounded-xl border border-border/60 bg-amber-500/5 flex flex-col justify-between space-y-3">
              <div className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Grammar Score</div>
              <div className="flex items-baseline gap-1">
                <span className={`text-3xl font-black font-sans ${getScoreTextColor(analysis.grammarScore)}`}>{analysis.grammarScore}</span>
                <span className="text-xs font-bold text-muted-foreground">/100</span>
              </div>
              <div className="w-full bg-muted h-2 rounded-full overflow-hidden">
                <div className={`${getScoreColor(analysis.grammarScore)} h-full transition-all duration-500`} style={{ width: `${analysis.grammarScore}%` }} />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Actionable Feedback (3 Columns) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Strengths Card */}
        <Card className="border-t-4 border-t-success shadow-xs">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-bold uppercase tracking-wider text-success flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" /> Key Strengths
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-2">
            {strengths.length > 0 ? (
              <ul className="space-y-3">
                {strengths.map((str, idx) => (
                  <li key={idx} className="flex gap-2 text-xs leading-normal">
                    <span className="text-success font-bold shrink-0 select-none">✓</span>
                    <span className="text-slate-700 dark:text-slate-300">{str}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-muted-foreground italic">No metrics analyzed.</p>
            )}
          </CardContent>
        </Card>

        {/* Weaknesses Card */}
        <Card className="border-t-4 border-t-danger shadow-xs">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-bold uppercase tracking-wider text-danger flex items-center gap-1.5">
              <XCircle className="w-4 h-4" /> Weaknesses
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-2">
            {weaknesses.length > 0 ? (
              <ul className="space-y-3">
                {weaknesses.map((weak, idx) => (
                  <li key={idx} className="flex gap-2 text-xs leading-normal">
                    <span className="text-danger font-bold shrink-0 select-none">✗</span>
                    <span className="text-slate-700 dark:text-slate-300">{weak}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-muted-foreground italic">No metrics analyzed.</p>
            )}
          </CardContent>
        </Card>

        {/* Suggestions Card */}
        <Card className="border-t-4 border-t-primary shadow-xs">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-bold uppercase tracking-wider text-primary flex items-center gap-1.5">
              <Lightbulb className="w-4 h-4" /> Suggestions
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-2">
            {suggestions.length > 0 ? (
              <ul className="space-y-3">
                {suggestions.map((sug, idx) => (
                  <li key={idx} className="flex gap-2 text-xs leading-normal">
                    <span className="text-primary font-bold shrink-0 select-none">★</span>
                    <span className="text-slate-700 dark:text-slate-300">{sug}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-muted-foreground italic">No metrics analyzed.</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
