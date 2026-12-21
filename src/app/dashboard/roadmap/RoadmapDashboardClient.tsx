"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Map,
  Sparkles,
  ArrowRight,
  TrendingUp,
  Clock,
  Compass,
  AlertTriangle,
  Loader2,
  CheckCircle,
  Activity,
  Plus
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { detectPathsAction, createRoadmapAction } from "@/lib/actions/roadmap";

interface RoadmapDashboardClientProps {
  initialResumes: any[];
  initialActiveResume: any | null;
  initialCareerDomains: any[];
  initialRoadmaps: any[];
  initialTargetGoal?: string;
}

export default function RoadmapDashboardClient({
  initialResumes,
  initialActiveResume,
  initialCareerDomains,
  initialRoadmaps,
  initialTargetGoal = ""
}: RoadmapDashboardClientProps) {
  const router = useRouter();
  
  // List of generated roadmaps in state
  const [roadmaps, setRoadmaps] = useState<any[]>(initialRoadmaps);
  const [isCreating, setIsCreating] = useState(Boolean(initialTargetGoal));
  const [activeResumeId] = useState(initialActiveResume?.id || "");

  // Goal & path configuration states
  const [targetGoal, setTargetGoal] = useState(initialTargetGoal);
  const [customGoal, setCustomGoal] = useState("");
  const [step, setStep] = useState<"goal" | "paths">("goal");
  const [detectedPaths, setDetectedPaths] = useState<any[]>([]);
  const [selectedPathName, setSelectedPathName] = useState("");

  const [isLoading, setIsLoading] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  // Standard career goals
  const standardGoals = [
    { value: "Frontend Developer", label: "Frontend Developer" },
    { value: "Backend Developer", label: "Backend Developer" },
    { value: "Full Stack Developer", label: "Full Stack Developer" },
    { value: "AI Engineer", label: "AI Engineer" },
    { value: "Cloud Engineer", label: "Cloud Engineer" },
    { value: "DevOps Engineer", label: "DevOps Engineer" },
    { value: "Data Scientist", label: "Data Scientist" },
    { value: "custom", label: "-- Custom Career Goal --" }
  ];

  // Combine standard and career recommendation domains
  const careerRecommendationGoals = initialCareerDomains.map((c) => ({
    value: c.domain,
    label: `${c.domain} (${c.readinessScore}% Match)`
  }));

  const combinedGoalOptions = [
    ...careerRecommendationGoals,
    ...standardGoals.filter(
      (s) => !initialCareerDomains.some((c) => c.domain.toLowerCase() === s.value.toLowerCase())
    )
  ];

  const handleDetectPaths = async (e: React.FormEvent) => {
    e.preventDefault();
    const finalGoal = targetGoal === "custom" ? customGoal : targetGoal;
    if (!finalGoal || finalGoal.trim().length === 0) {
      setActionError("Please select or input a target career goal first.");
      return;
    }

    if (!activeResumeId) {
      setActionError("An active resume version is required to evaluate path alignments.");
      return;
    }

    setIsLoading(true);
    setActionError(null);

    try {
      const result = await detectPathsAction(activeResumeId, finalGoal);
      if (result.success && result.paths) {
        setDetectedPaths(result.paths);
        setStep("paths");
      } else {
        setActionError(result.error || "Failed to detect potential career learning paths.");
      }
    } catch (err: any) {
      setActionError(err.message || "Failed to call path detection service.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateRoadmap = async (pathName: string, alignmentScore: string, targetRole: string) => {
    // Log all roadmap generation parameters before submission
    console.log("[Roadmap Client Submission Logging]:", {
      resumeId: activeResumeId,
      selectedCareerGoal: targetRole,
      selectedPath: pathName,
      alignmentScore
    });

    setIsLoading(true);
    setActionError(null);
    setSelectedPathName(pathName);

    try {
      const result = await createRoadmapAction(
        activeResumeId,
        targetRole,
        pathName,
        alignmentScore
      );
      if (result.success && result.roadmapId) {
        router.push(`/dashboard/roadmap/${result.roadmapId}`);
      } else {
        setActionError(result.error || "Failed to generate visual roadmap milestones.");
        setIsLoading(false);
      }
    } catch (err: any) {
      setActionError(err.message || "Failed to execute roadmap generation action.");
      setIsLoading(false);
    }
  };

  const getScoreColorClass = (score: number) => {
    if (score >= 85) return "text-emerald-500";
    if (score >= 70) return "text-blue-500";
    if (score >= 50) return "text-amber-500";
    return "text-rose-500";
  };

  const getProgressBarColor = (score: number) => {
    if (score >= 85) return "bg-emerald-500";
    if (score >= 70) return "bg-blue-500";
    if (score >= 50) return "bg-amber-500";
    return "bg-rose-500";
  };

  return (
    <div className="space-y-8 max-w-5xl mx-auto pb-12">
      {/* Title block */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="font-heading text-2xl md:text-3xl font-bold tracking-tight flex items-center gap-2">
            <Compass className="w-6 h-6 text-primary" /> AI Career Navigation GPS
          </h1>
          <p className="text-muted-foreground text-sm font-medium">
            Personalized, dynamic interactive roadmaps to bridge skill gaps and guide you to placement readiness
          </p>
        </div>
        {!isCreating && initialActiveResume && (
          <Button onClick={() => { setIsCreating(true); setStep("goal"); setActionError(null); }} className="font-bold shadow-xs">
            <Plus className="w-4 h-4 mr-2" /> Generate New Roadmap
          </Button>
        )}
      </div>

      {/* A. If Creating Roadmap Wizard */}
      {isCreating && (
        <Card className="border border-border/60 shadow-xs animate-in fade-in duration-300">
          <CardHeader className="pb-4 border-b border-border/40 flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-base font-bold flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-primary animate-pulse" />
                {step === "goal" ? "Choose Career Target" : "Select Your Specialization Track"}
              </CardTitle>
              <CardDescription className="text-xs">
                {step === "goal" 
                  ? "Indicate your target job role. We will scan your resume to outline matching stack options."
                  : `Multiple paths detected for: "${targetGoal === "custom" ? customGoal : targetGoal}". Choose one to build your tree.`}
              </CardDescription>
            </div>
            <Button variant="ghost" size="sm" className="text-muted-foreground font-bold hover:bg-muted" onClick={() => setIsCreating(false)}>
              Cancel
            </Button>
          </CardHeader>
          <CardContent className="pt-6">
            
            {/* Step 1: Goal input selection */}
            {step === "goal" && (
              <form onSubmit={handleDetectPaths} className="space-y-4 max-w-md">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                    Target Career Goal
                  </label>
                  <Select
                    options={combinedGoalOptions}
                    value={targetGoal}
                    onChange={(e) => setTargetGoal(e.target.value)}
                  />
                </div>

                {targetGoal === "custom" && (
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                      Enter Custom Career Goal
                    </label>
                    <Input
                      placeholder="e.g. Cybersecurity Analyst, Game Developer"
                      value={customGoal}
                      onChange={(e) => setCustomGoal(e.target.value)}
                    />
                  </div>
                )}

                {actionError && (
                  <div className="p-3 rounded-lg bg-rose-50 dark:bg-rose-950/20 border border-rose-100 dark:border-rose-900/40 text-xs text-rose-600 dark:text-rose-300 flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{actionError}</span>
                  </div>
                )}

                <Button type="submit" disabled={isLoading} className="font-bold shadow-xs">
                  {isLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" /> Aligning Career Paths...
                    </>
                  ) : (
                    <>
                      Detect Learning Tracks <ArrowRight className="w-4 h-4 ml-1.5" />
                    </>
                  )}
                </Button>
              </form>
            )}

            {/* Step 2: Path suggestion results */}
            {step === "paths" && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {detectedPaths.map((path, idx) => (
                    <Card key={idx} className="hover:border-primary/60 transition-all duration-200 shadow-xs hover:shadow-md border border-border/60 flex flex-col justify-between" style={{ contentVisibility: "auto" }}>
                      <CardHeader className="pb-3">
                        <span className="text-[10px] font-bold uppercase tracking-widest text-primary">
                          {path.targetRole || "Career Path"}
                        </span>
                        <CardTitle className="text-sm font-bold text-slate-800 dark:text-slate-200 mt-1">{path.pathName}</CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-4 flex-grow flex flex-col justify-between">
                        <div className="space-y-3">
                          <p className="text-xs text-muted-foreground leading-relaxed">{path.pathDescription}</p>
                          <div className="p-2.5 rounded bg-muted/30 border border-border/40 text-[11px] font-medium text-slate-700 dark:text-slate-300">
                            <strong>AI Alignment Match:</strong> {path.alignmentScore}
                          </div>
                        </div>
                        <Button
                          className="w-full font-bold text-xs mt-4 shadow-xs"
                          onClick={() => handleCreateRoadmap(path.pathName, path.alignmentScore, path.targetRole)}
                          disabled={isLoading}
                        >
                          {isLoading && selectedPathName === path.pathName ? (
                            <>
                              <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" /> Building Map...
                            </>
                          ) : (
                            <>
                              Generate Roadmap <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
                            </>
                          )}
                        </Button>
                      </CardContent>
                    </Card>
                  ))}
                </div>

                {actionError && (
                  <div className="p-3 rounded-lg bg-rose-50 dark:bg-rose-950/20 border border-rose-100 dark:border-rose-900/40 text-xs text-rose-600 dark:text-rose-300 flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{actionError}</span>
                  </div>
                )}

                <Button variant="outline" size="sm" className="font-semibold" onClick={() => setStep("goal")}>
                  Back to goals
                </Button>
              </div>
            )}

          </CardContent>
        </Card>
      )}

      {/* B. Roadmaps List */}
      {!isCreating && (
        <div className="space-y-6">
          {roadmaps.length === 0 ? (
            /* Empty welcome state */
            <div className="text-center border border-dashed border-border/80 rounded-xl p-12 space-y-4">
              <div className="p-4 rounded-full bg-primary/10 text-primary w-fit mx-auto animate-pulse">
                <Map className="w-8 h-8" />
              </div>
              <h3 className="font-heading text-lg font-bold text-slate-800 dark:text-slate-200">
                No Career Roadmap Generated Yet
              </h3>
              <p className="text-xs text-muted-foreground max-w-sm mx-auto leading-relaxed">
                To start, click "Generate New Roadmap" above. Select your career target and choose a technology path. The GPS will trace structural milestones, CS topics, and learning materials tailored to your profile gaps.
              </p>
              {initialActiveResume ? (
                <Button onClick={() => { setIsCreating(true); setStep("goal"); setActionError(null); }} className="font-bold">
                  Generate Roadmap Now
                </Button>
              ) : (
                <div className="p-3 rounded-lg bg-amber-50 dark:bg-amber-950/20 border border-amber-100 dark:border-amber-900/40 text-xs text-amber-700 dark:text-amber-300 max-w-sm mx-auto flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>Please upload a resume first to evaluate career tracks.</span>
                </div>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {roadmaps.map((r) => (
                <Card key={r.id} className="hover:-translate-y-0.5 transition-all duration-200 shadow-xs hover:shadow-md border border-border/60" style={{ contentVisibility: "auto" }}>
                  <CardHeader className="pb-3">
                    <div className="flex justify-between items-start gap-3">
                      <div>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-primary bg-primary/5 px-2 py-0.5 rounded-full border border-primary/10">
                          {r.selectedPath}
                        </span>
                        <CardTitle className="text-base font-bold text-slate-800 dark:text-slate-200 mt-2.5">
                          {r.targetCareer}
                        </CardTitle>
                      </div>
                      <span className={`text-xs font-bold leading-none ${getScoreColorClass(r.currentReadiness)}`}>
                        {r.currentReadiness}% Readiness
                      </span>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {/* Progress bar */}
                    <div className="w-full bg-muted h-2 rounded-full overflow-hidden">
                      <div className={`h-full rounded-full transition-all duration-500 ${getProgressBarColor(r.currentReadiness)}`} style={{ width: `${r.currentReadiness}%` }} />
                    </div>
                    
                    <div className="flex justify-between items-center text-[10px] text-muted-foreground border-t border-border/40 pt-3">
                      <span>Target: {r.targetReadiness}% readiness goal</span>
                      <span>Created: {new Date(r.createdAt).toLocaleDateString()}</span>
                    </div>
                    
                    <Button asChild className="w-full font-bold text-xs shadow-xs">
                      <a href={`/dashboard/roadmap/${r.id}`}>
                        Resume Learning Track <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
                      </a>
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
