"use client";

import React, { useState } from "react";
import {
  Sparkles,
  Loader2,
  Clock,
  Code,
  Layers,
  ArrowRight,
  TrendingUp,
  Award,
  AlertTriangle,
  Zap,
  PlayCircle
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { generateRecommendationsAction } from "@/lib/actions/projectMentor";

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

interface ProjectRecommendationsClientProps {
  initialRecommendations: any[];
  activeResumeId: string | null;
  activeResumeFileName: string | null;
}

export default function ProjectRecommendationsClient({
  initialRecommendations,
  activeResumeId,
  activeResumeFileName
}: ProjectRecommendationsClientProps) {
  const [recommendations, setRecommendations] = useState<any[]>(initialRecommendations);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerateRecommendations = async () => {
    if (!activeResumeId) {
      setError("Active resume version not found. Please upload a resume first.");
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const result = await generateRecommendationsAction(activeResumeId);
      if (result.success && result.recommendations) {
        setRecommendations(result.recommendations);
      } else {
        setError(result.error || "Failed to generate recommended projects.");
      }
    } catch (err: any) {
      setError(err.message || "Failed to trigger project recommendation engine.");
    } finally {
      setIsLoading(false);
    }
  };

  const getDifficultyColor = (diff: string) => {
    if (diff === "Beginner") return "text-emerald-600 bg-emerald-50 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-900/30";
    if (diff === "Intermediate") return "text-blue-600 bg-blue-50 dark:bg-blue-950/20 border-blue-200 dark:border-blue-900/30";
    return "text-purple-600 bg-purple-50 dark:bg-purple-950/20 border-purple-200 dark:border-purple-900/30";
  };

  const getPriorityColor = (priority: string) => {
    if (priority === "High") return "text-rose-600 bg-rose-50 dark:bg-rose-950/20 border-rose-200 dark:border-rose-900/30";
    if (priority === "Medium") return "text-amber-600 bg-amber-50 dark:bg-amber-950/20 border-amber-200 dark:border-amber-900/30";
    return "text-slate-600 bg-slate-50 dark:bg-slate-950/20 border-slate-200 dark:border-slate-900/30";
  };

  return (
    <div className="space-y-6">
      
      {/* Header card with action */}
      <Card className="border border-border/60 shadow-xs">
        <CardHeader className="pb-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <CardTitle className="text-base font-bold flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-primary" /> Target Project Roadmaps
            </CardTitle>
            <CardDescription className="text-xs">
              {activeResumeFileName
                ? `Custom roadmaps dynamically compiled based on active resume: ${activeResumeFileName}`
                : "Base resume document not detected."}
            </CardDescription>
          </div>

          {activeResumeId && (
            <Button
              onClick={handleGenerateRecommendations}
              disabled={isLoading}
              size="sm"
              className="font-bold shadow-xs shrink-0"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" /> Aligning Roadmaps...
                </>
              ) : recommendations.length > 0 ? (
                "Re-generate Recommendations"
              ) : (
                <>
                  <PlayCircle className="w-3.5 h-3.5 mr-1.5" /> Generate Project suggestions
                </>
              )}
            </Button>
          )}
        </CardHeader>
      </Card>

      {error && (
        <div className="p-3 rounded-lg bg-rose-50 dark:bg-rose-950/20 border border-rose-100 dark:border-rose-900/40 text-xs text-rose-600 dark:text-rose-300 flex items-start gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {/* Empty State */}
      {recommendations.length === 0 && !isLoading && (
        <div className="text-center p-12 border border-dashed border-border/80 rounded-xl space-y-4">
          <Sparkles className="w-12 h-12 text-muted-foreground/60 mx-auto" />
          <div className="max-w-md mx-auto space-y-1.5">
            <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">No Recommendations Yet</h3>
            <p className="text-xs text-muted-foreground">
              Click the suggestions button to trigger the Project Mentor agent. It analyzes your skill gaps and target domain to draft custom roadmaps.
            </p>
          </div>
          {activeResumeId ? (
            <Button onClick={handleGenerateRecommendations} className="font-bold text-xs shadow-xs">
              Generate Project suggestions
            </Button>
          ) : (
            <p className="text-xs text-rose-500 font-semibold">
              Please upload and analyze a resume version to unlock recommendations.
            </p>
          )}
        </div>
      )}

      {/* Loading State */}
      {isLoading && recommendations.length === 0 && (
        <div className="text-center p-12 space-y-3">
          <Loader2 className="w-8 h-8 text-primary animate-spin mx-auto" />
          <p className="text-xs text-muted-foreground italic font-semibold">
            Mentor is evaluating resume skill gaps and drafting target project roadmaps...
          </p>
        </div>
      )}

      {/* Recommendations Cards */}
      {recommendations.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {recommendations.map((p, idx) => {
            const skills = parseJsonArray(p.skills);
            const features = parseJsonArray(p.features);
            const architecture = parseJsonArray(p.architecture);

            return (
              <Card
                key={p.id || idx}
                className="hover:border-primary/50 transition-all duration-200 shadow-xs border border-border/60 flex flex-col justify-between"
                style={{ contentVisibility: "auto" }}
              >
                {/* Header info */}
                <CardHeader className="pb-3 border-b border-border/40">
                  <div className="flex items-center justify-between gap-2">
                    <span className={`px-2 py-0.5 rounded-full border text-[9px] font-bold ${getDifficultyColor(p.difficulty)}`}>
                      {p.difficulty}
                    </span>
                    <span className={`px-2 py-0.5 rounded-full border text-[9px] font-bold ${getPriorityColor(p.priority)}`}>
                      Priority: {p.priority}
                    </span>
                  </div>
                  <CardTitle className="text-sm font-bold text-slate-800 dark:text-slate-200 mt-2">
                    {p.projectName}
                  </CardTitle>
                  <p className="text-[10px] text-muted-foreground italic mt-1.5 leading-relaxed">
                    <strong>Reason:</strong> {p.priorityReason}
                  </p>
                </CardHeader>

                {/* Detail elements */}
                <CardContent className="pt-4 space-y-4 flex-grow flex flex-col justify-between">
                  <div className="space-y-4">
                    
                    {/* Duration */}
                    <div className="flex items-center gap-1.5 text-[10px] font-bold text-slate-700 dark:text-slate-300">
                      <Clock className="w-3.5 h-3.5 text-primary" /> Estimated: {p.estimatedDays} Days
                    </div>

                    {/* Tech stack */}
                    <div className="space-y-1">
                      <span className="text-[9px] font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1">
                        <Code className="w-3 h-3 text-primary" /> Tech stack
                      </span>
                      <div className="flex flex-wrap gap-1">
                        {skills.map((s, sIdx) => (
                          <span key={sIdx} className="text-[9px] bg-muted/65 px-1.5 py-0.5 rounded border border-border/30 font-medium">
                            {s}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Features checklist */}
                    <div className="space-y-1">
                      <span className="text-[9px] font-bold uppercase tracking-wider text-muted-foreground block">
                        Core Features
                      </span>
                      <ul className="list-disc pl-3 text-[10px] text-muted-foreground leading-relaxed space-y-0.5">
                        {features.map((f, fIdx) => <li key={fIdx}>{f}</li>)}
                      </ul>
                    </div>

                    {/* Architecture diagram description */}
                    <div className="space-y-1">
                      <span className="text-[9px] font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1">
                        <Layers className="w-3.5 h-3.5 text-primary" /> Recommended Architecture
                      </span>
                      <div className="text-[10px] bg-muted/20 border border-border/30 rounded p-2 leading-relaxed text-muted-foreground italic font-medium">
                        {architecture.join(" ➔ ") || "Standard Multi-tier Client-Server"}
                      </div>
                    </div>

                  </div>

                  {/* Impact Gauges */}
                  <div className="space-y-3 pt-4 border-t border-border/30">
                    
                    {/* Resume Impact */}
                    <div className="space-y-1">
                      <div className="flex justify-between text-[10px] font-bold">
                        <span className="text-slate-700 dark:text-slate-300">Resume Impact</span>
                        <span className="text-primary">{p.resumeImpact}%</span>
                      </div>
                      <div className="w-full bg-muted h-1.5 rounded-full overflow-hidden">
                        <div className="h-full bg-primary rounded-full" style={{ width: `${p.resumeImpact}%` }} />
                      </div>
                    </div>

                    {/* Recruiter appeal / placement value */}
                    <div className="space-y-1">
                      <div className="flex justify-between text-[10px] font-bold">
                        <span className="text-slate-700 dark:text-slate-300">Placement Value</span>
                        <span className="text-emerald-500 font-bold">{p.placementValue}%</span>
                      </div>
                      <div className="w-full bg-muted h-1.5 rounded-full overflow-hidden">
                        <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${p.placementValue}%` }} />
                      </div>
                    </div>

                  </div>

                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

    </div>
  );
}
