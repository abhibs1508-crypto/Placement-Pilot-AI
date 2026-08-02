"use client";

import React, { useState } from "react";
import {
  TrendingUp,
  Award,
  BookOpen,
  Briefcase,
  AlertTriangle,
  ArrowRight,
  Sparkles,
  ChevronRight,
  HelpCircle,
  Lightbulb,
  CheckCircle2
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

interface CareerRecommendation {
  id: string;
  domain: string;
  readinessScore: number;
  strengths: any;
  missingSkills: any;
  suggestions: any;
}

interface CareerIntelligenceViewerProps {
  careerRecommendations: CareerRecommendation[];
  recommendedJobsJson: any;
}

// Safe JSON array parser helper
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

export default function CareerIntelligenceViewer({
  careerRecommendations,
  recommendedJobsJson
}: CareerIntelligenceViewerProps) {
  const [selectedDomainIdx, setSelectedDomainIdx] = useState(0);

  if (careerRecommendations.length === 0) {
    return null;
  }

  // Sort recommendations descending by score to ensure top is first
  const sortedDomains = [...careerRecommendations].sort((a, b) => b.readinessScore - a.readinessScore);
  const activeDomain = sortedDomains[selectedDomainIdx] || sortedDomains[0];

  // Parse recommended jobs JSON safely
  const recommendedJobs = parseJsonArray(recommendedJobsJson);

  const getScoreColorClass = (score: number) => {
    if (score >= 85) return "bg-emerald-500";
    if (score >= 70) return "bg-blue-500";
    if (score >= 50) return "bg-amber-500";
    return "bg-rose-500";
  };

  const getScoreBgClass = (score: number) => {
    if (score >= 85) return "text-emerald-700 bg-emerald-50 dark:bg-emerald-950/20 border-emerald-100 dark:border-emerald-900/40";
    if (score >= 70) return "text-blue-700 bg-blue-50 dark:bg-blue-950/20 border-blue-100 dark:border-blue-900/40";
    if (score >= 50) return "text-amber-700 bg-amber-50 dark:bg-amber-950/20 border-amber-100 dark:border-amber-900/40";
    return "text-rose-700 bg-rose-50 dark:bg-rose-950/20 border-rose-100 dark:border-rose-900/40";
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-300" style={{ contentVisibility: "auto" }}>
      {/* Divider */}
      <hr className="border-border/40" />

      {/* Header Area */}
      <div className="flex flex-col gap-1">
        <h2 className="font-heading text-xl md:text-2xl font-bold tracking-tight flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-primary" /> AI Career Intelligence
        </h2>
        <p className="text-muted-foreground text-xs font-medium">
          Personalized domain readiness indicators, targeted learning paths, and recommended job roles
        </p>
      </div>

      {/* Main Grid: Domain list & details (2 columns) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left: Progress bars for Top 5 Career Domains (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          <Card className="border border-border/60 shadow-xs">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-bold flex items-center gap-2">
                <TrendingUp className="w-4.5 h-4.5 text-primary" /> Top Career Domains
              </CardTitle>
              <CardDescription className="text-[11px]">
                Calculated suitability based on experience and tech stack overlaps
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {sortedDomains.slice(0, 5).map((dom, idx) => {
                const isActive = idx === selectedDomainIdx;
                return (
                  <button
                    key={dom.id}
                    onClick={() => setSelectedDomainIdx(idx)}
                    className={`w-full text-left p-3 rounded-lg border transition-all duration-200 block space-y-2 ${
                      isActive
                        ? "bg-primary/5 border-primary shadow-xs"
                        : "bg-card border-border/40 hover:bg-muted/30"
                    }`}
                  >
                    <div className="flex justify-between items-center text-xs font-bold">
                      <span className="text-slate-800 dark:text-slate-200 truncate">{dom.domain}</span>
                      <span className={`${isActive ? "text-primary" : "text-muted-foreground"}`}>{dom.readinessScore}%</span>
                    </div>
                    {/* Custom progress bar */}
                    <div className="w-full bg-muted h-2 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${getScoreColorClass(dom.readinessScore)}`}
                        style={{ width: `${dom.readinessScore}%` }}
                      />
                    </div>
                  </button>
                );
              })}
            </CardContent>
          </Card>
        </div>

        {/* Right: Selected Domain Details (7 cols) */}
        <div className="lg:col-span-7">
          {activeDomain ? (
            <Card className="border border-border/60 shadow-xs h-full">
              <CardHeader className="pb-3 border-b border-border/40">
                <div className="flex justify-between items-center gap-4">
                  <div>
                    <CardTitle className="text-base font-bold text-slate-800 dark:text-slate-200">
                      {activeDomain.domain}
                    </CardTitle>
                    <CardDescription className="text-xs">
                      Detailed fit analysis & gap optimization suggestions
                    </CardDescription>
                  </div>
                  <span className={`text-xs font-bold px-3 py-1 rounded-full border border-solid shrink-0 ${getScoreBgClass(activeDomain.readinessScore)}`}>
                    Readiness: {activeDomain.readinessScore}%
                  </span>
                </div>
              </CardHeader>
              <CardContent className="pt-6 space-y-6">
                
                {/* Strengths */}
                <div className="space-y-2.5">
                  <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500" /> Key Strengths
                  </h4>
                  <ul className="space-y-1.5">
                    {parseJsonArray(activeDomain.strengths).map((pt, idx) => (
                      <li key={idx} className="text-xs text-muted-foreground leading-relaxed flex items-start gap-2">
                        <ChevronRight className="w-3.5 h-3.5 text-primary shrink-0 mt-0.5" />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <hr className="border-border/40" />

                {/* Missing Skills / Gaps */}
                <div className="space-y-2.5">
                  <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
                    <AlertTriangle className="w-4 h-4 text-rose-500" /> Skill Gaps Detected
                  </h4>
                  <div className="flex flex-wrap gap-1.5">
                    {parseJsonArray(activeDomain.missingSkills).length === 0 ? (
                      <span className="text-xs text-muted-foreground italic">No skill gaps found for this domain. You are fully ready!</span>
                    ) : (
                      parseJsonArray(activeDomain.missingSkills).map((skill, idx) => (
                        <span
                          key={idx}
                          className="inline-flex items-center gap-1 text-[11px] font-bold bg-rose-50 dark:bg-rose-950/20 text-rose-700 dark:text-rose-300 border border-rose-100 dark:border-rose-900/40 px-2.5 py-0.5 rounded-md"
                        >
                          {skill}
                        </span>
                      ))
                    )}
                  </div>
                </div>

                <hr className="border-border/40" />

                {/* Learning Roadmap / Suggestions */}
                <div className="space-y-2.5">
                  <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
                    <Lightbulb className="w-4 h-4 text-indigo-500" /> Suggested Learning Roadmap
                  </h4>
                  <ul className="space-y-2">
                    {parseJsonArray(activeDomain.suggestions).map((pt, idx) => (
                      <li key={idx} className="text-xs text-muted-foreground leading-relaxed p-2.5 rounded-lg bg-indigo-50/40 dark:bg-indigo-950/10 border border-indigo-100/30 flex items-start gap-2.5">
                        <BookOpen className="w-4 h-4 text-indigo-500 shrink-0 mt-0.5" />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>

              </CardContent>
            </Card>
          ) : (
            <div className="h-full flex items-center justify-center border border-dashed border-border/80 rounded-xl p-12 text-center text-xs text-muted-foreground">
              Select a domain on the left to view readiness report.
            </div>
          )}
        </div>

      </div>

      {/* Recommended Jobs Grid Section */}
      {recommendedJobs.length > 0 && (
        <div className="space-y-4">
          <div className="flex flex-col gap-1">
            <h3 className="font-heading text-base font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2">
              <Briefcase className="w-4.5 h-4.5 text-primary" /> Top 10 Recommended Jobs
            </h3>
            <p className="text-[11px] text-muted-foreground">
              Roles matches calculated dynamically against your profile qualifications
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-4">
            {recommendedJobs.map((job: any, idx: number) => (
              <Card key={idx} className="hover:-translate-y-0.5 transition-all duration-200 shadow-xs hover:shadow-md border border-border/60">
                <CardHeader className="p-4 pb-2">
                  <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full w-fit ${
                    job.matchScore >= 85
                      ? "bg-emerald-500/10 text-emerald-600"
                      : job.matchScore >= 70
                      ? "bg-blue-500/10 text-blue-600"
                      : "bg-amber-500/10 text-amber-600"
                  }`}>
                    {job.matchScore}% Match
                  </span>
                  <CardTitle className="text-xs font-bold text-slate-800 dark:text-slate-200 mt-2 line-clamp-2 min-h-[32px]">
                    {job.title}
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-4 pt-2 border-t border-border/40 mt-3 flex justify-end">
                  <Button asChild size="sm" variant="ghost" className="text-[10px] font-bold text-primary px-2 hover:bg-primary/5">
                    <a href={`/dashboard/job-match?title=${encodeURIComponent(job.title)}`}>
                      Analyze Fit <ArrowRight className="w-3 h-3 ml-1" />
                    </a>
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
