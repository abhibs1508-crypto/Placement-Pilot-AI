"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Compass,
  ArrowLeft,
  Calendar,
  CheckCircle,
  PlayCircle,
  Lock,
  Clock,
  BookOpen,
  Youtube,
  GraduationCap,
  ExternalLink,
  ChevronRight,
  Loader2,
  ListTodo,
  TrendingUp,
  Award
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { toggleMilestoneAction } from "@/lib/actions/roadmap";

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

// Safe JSON object parser helper
const parseJsonObject = (val: any): Record<string, string> => {
  if (val && typeof val === "object" && !Array.isArray(val)) return val;
  if (typeof val === "string") {
    try {
      return JSON.parse(val);
    } catch {
      return {};
    }
  }
  return {};
};

interface RoadmapDetailClientProps {
  roadmap: any;
}

export default function RoadmapDetailClient({ roadmap: initialRoadmap }: RoadmapDetailClientProps) {
  const router = useRouter();
  const [roadmap, setRoadmap] = useState(initialRoadmap);
  const [selectedMilestone, setSelectedMilestone] = useState<any | null>(null);
  const [isUpdating, setIsUpdating] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  // Map milestones to order and check unlocked states
  const milestones = [...roadmap.milestones].sort((a, b) => a.order - b.order);
  const progressList = roadmap.progress;

  const isMilestoneCompleted = (milestoneId: string) => {
    return progressList.find((p: any) => p.milestoneId === milestoneId)?.completed || false;
  };

  // Milestone is unlocked if it's the first one OR the one before it is completed
  const isMilestoneUnlocked = (m: any, idx: number) => {
    if (idx === 0) return true;
    const prevMilestone = milestones[idx - 1];
    return isMilestoneCompleted(prevMilestone.id);
  };

  // Metrics calculations
  const totalMilestones = milestones.length;
  const completedCount = progressList.filter((p: any) => p.completed).length;
  const remainingCount = totalMilestones - completedCount;

  // Sum estimatedDays of remaining unlocked milestones
  const estimatedDaysRemaining = milestones.reduce((sum: number, m: any) => {
    if (!isMilestoneCompleted(m.id)) {
      return sum + (m.estimatedDays || 7);
    }
    return sum;
  }, 0);

  const handleToggleMilestone = async (milestoneId: string, currentCompletedState: boolean) => {
    setIsUpdating(true);
    setActionError(null);
    const newState = !currentCompletedState;

    try {
      const result = await toggleMilestoneAction(roadmap.id, milestoneId, newState);
      if (result.success && result.progress) {
        // Hydrate local state update
        const updatedProgressList = progressList.map((p: any) =>
          p.milestoneId === milestoneId ? { ...p, completed: newState, completedAt: newState ? new Date() : null } : p
        );
        const newReadiness = result.progress.completedCount === result.progress.total
          ? roadmap.targetReadiness
          : Math.round(roadmap.currentReadiness + (newState ? 3 : -3)); // Local estimate till page dynamic refresh
        
        const updatedRoadmap = {
          ...roadmap,
          currentReadiness: result.progress.completedCount === result.progress.total ? roadmap.targetReadiness : result.progress.completedCount === 0 ? roadmap.currentReadiness : Math.round(roadmap.currentReadiness + (newState ? 3 : -3)),
          progress: updatedProgressList
        };
        
        // Re-assign updated metrics
        setRoadmap(updatedRoadmap);

        // Update selectedMilestone preview block
        if (selectedMilestone?.id === milestoneId) {
          setSelectedMilestone(milestones.find((m) => m.id === milestoneId));
        }

        // Full router refresh to update server-side context
        router.refresh();
      } else {
        setActionError(result.error || "Failed to update milestone progress.");
      }
    } catch (err: any) {
      setActionError(err.message || "Failed to call progress action.");
    } finally {
      setIsUpdating(false);
    }
  };

  const getDifficultyColorClass = (diff: string) => {
    switch (diff?.toLowerCase()) {
      case "beginner": return "text-emerald-600 bg-emerald-50 border-emerald-100 dark:bg-emerald-950/20 dark:border-emerald-900/40";
      case "intermediate": return "text-blue-600 bg-blue-50 border-blue-100 dark:bg-blue-950/20 dark:border-blue-900/40";
      case "advanced": return "text-amber-600 bg-amber-50 border-amber-100 dark:bg-amber-950/20 dark:border-amber-900/40";
      case "placement ready": return "text-rose-600 bg-rose-50 border-rose-100 dark:bg-rose-950/20 dark:border-rose-900/40 font-bold";
      default: return "text-muted-foreground bg-muted border-border/40";
    }
  };

  const getScoreColorClass = (score: number) => {
    if (score >= 85) return "text-emerald-500";
    if (score >= 70) return "text-blue-500";
    if (score >= 50) return "text-amber-500";
    return "text-rose-500";
  };

  return (
    <div className="space-y-8 max-w-6xl mx-auto pb-12">
      {/* 1. Header controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Button asChild size="icon" variant="outline" className="rounded-full shadow-xs">
            <a href="/dashboard/roadmap">
              <ArrowLeft className="w-4 h-4" />
            </a>
          </Button>
          <div className="flex flex-col gap-0.5">
            <h1 className="font-heading text-xl md:text-2xl font-bold tracking-tight text-slate-800 dark:text-slate-200">
              {roadmap.targetCareer}
            </h1>
            <p className="text-xs text-muted-foreground font-medium">
              Framework Path: <strong className="text-primary font-bold">{roadmap.selectedPath}</strong>
            </p>
          </div>
        </div>
      </div>

      {/* 2. Dashboard Cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <Card className="border border-border/60 shadow-xs p-4 flex flex-col justify-between">
          <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Active Path</span>
          <span className="text-sm font-bold text-slate-800 dark:text-slate-200 truncate mt-2">{roadmap.selectedPath}</span>
        </Card>
        
        <Card className="border border-border/60 shadow-xs p-4 flex flex-col justify-between">
          <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Progress</span>
          <span className="text-sm font-bold text-slate-800 dark:text-slate-200 mt-2">{completedCount} / {totalMilestones} Completed</span>
        </Card>

        <Card className="border border-border/60 shadow-xs p-4 flex flex-col justify-between">
          <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Milestones Left</span>
          <span className="text-sm font-bold text-slate-800 dark:text-slate-200 mt-2">{remainingCount} Steps</span>
        </Card>

        <Card className="border border-border/60 shadow-xs p-4 flex flex-col justify-between">
          <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Est. Preparation</span>
          <span className="text-sm font-bold text-slate-800 dark:text-slate-200 mt-2">{estimatedDaysRemaining} Days left</span>
        </Card>

        <Card className="border border-border/60 shadow-xs p-4 flex flex-col justify-between">
          <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Placement Score</span>
          <span className={`text-base font-black flex items-center gap-1 mt-2 ${getScoreColorClass(roadmap.currentReadiness)}`}>
            <Award className="w-4 h-4 fill-current" />
            {roadmap.currentReadiness}%
          </span>
        </Card>
      </div>

      {/* 3. Main Tree vs Sidebar detail grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Side: Interactive Tree map (7 cols) */}
        <div className="lg:col-span-7 flex flex-col items-center py-6 bg-slate-50/50 dark:bg-slate-900/10 rounded-2xl border border-border/40 relative">
          
          {milestones.map((milestone, idx) => {
            const isCompleted = isMilestoneCompleted(milestone.id);
            const isUnlocked = isMilestoneUnlocked(milestone, idx);
            const isSelected = selectedMilestone?.id === milestone.id;

            return (
              <div key={milestone.id} className="flex flex-col items-center w-full relative z-10">
                {/* Visual Connector Line between nodes */}
                {idx > 0 && (
                  <div
                    className={`w-0.5 h-10 transition-all duration-300 ${
                      isCompleted ? "bg-emerald-500" : isUnlocked ? "bg-primary/40 border-dashed" : "bg-muted-foreground/20"
                    }`}
                  />
                )}

                {/* Milestone Node Button */}
                <button
                  onClick={() => {
                    if (isUnlocked) {
                      setSelectedMilestone(milestone);
                      setActionError(null);
                    }
                  }}
                  className={`w-[260px] text-left p-3.5 rounded-xl border transition-all duration-200 flex items-center justify-between shadow-xs ${
                    isSelected
                      ? "border-primary ring-2 ring-primary/20 bg-primary/5"
                      : isCompleted
                      ? "border-emerald-200 bg-emerald-50/20 dark:bg-emerald-950/5 hover:bg-emerald-50/30"
                      : isUnlocked
                      ? "border-border/60 bg-card hover:border-primary/40 hover:-translate-y-0.5 hover:shadow-sm"
                      : "border-border/30 bg-muted/20 opacity-60 cursor-not-allowed"
                  }`}
                >
                  <div className="space-y-1 truncate pr-2">
                    <span className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest">Step {idx + 1}</span>
                    <h3 className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate">{milestone.title}</h3>
                  </div>

                  <div className="shrink-0">
                    {isCompleted ? (
                      <CheckCircle className="w-5 h-5 text-emerald-500 fill-emerald-50" />
                    ) : isUnlocked ? (
                      <PlayCircle className="w-5 h-5 text-primary" />
                    ) : (
                      <Lock className="w-4 h-4 text-muted-foreground" />
                    )}
                  </div>
                </button>
              </div>
            );
          })}

        </div>

        {/* Right Side: Selected Milestone Detail slide-over / sidebar drawer card (5 cols) */}
        <div className="lg:col-span-5">
          {selectedMilestone ? (
            <Card className="border border-border/60 shadow-xs sticky top-8">
              <CardHeader className="pb-3 border-b border-border/40">
                <div className="flex justify-between items-start gap-4">
                  <div className="space-y-1">
                    <span className={`inline-flex items-center text-[10px] font-bold px-2 py-0.5 rounded-full border border-solid ${getDifficultyColorClass(selectedMilestone.difficulty)}`}>
                      {selectedMilestone.difficulty}
                    </span>
                    <CardTitle className="text-sm font-bold text-slate-800 dark:text-slate-200 pt-1">
                      {selectedMilestone.title}
                    </CardTitle>
                  </div>
                  <div className="text-[11px] font-bold text-slate-500 shrink-0 flex items-center gap-1 bg-muted/60 px-2 py-1 rounded">
                    <Clock className="w-3.5 h-3.5" /> {selectedMilestone.estimatedDays} Days
                  </div>
                </div>
              </CardHeader>
              <CardContent className="pt-6 space-y-6">
                
                {/* Description */}
                <div className="space-y-1.5">
                  <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
                    <Compass className="w-4 h-4 text-primary" /> Learning Target
                  </h4>
                  <p className="text-xs text-muted-foreground leading-relaxed">{selectedMilestone.description}</p>
                </div>

                <hr className="border-border/40" />

                {/* Recommended Projects */}
                <div className="space-y-2.5">
                  <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
                    <ListTodo className="w-4 h-4 text-indigo-500" /> Milestone Project Targets
                  </h4>
                  <div className="space-y-2">
                    {parseJsonArray(selectedMilestone.projects).map((proj, idx) => (
                      <div key={idx} className="p-2 rounded-lg bg-indigo-50/30 dark:bg-indigo-950/10 border border-indigo-100/20 text-xs font-semibold text-slate-700 dark:text-slate-300">
                        {proj}
                      </div>
                    ))}
                  </div>
                </div>

                <hr className="border-border/40" />

                {/* Learning Resources */}
                <div className="space-y-3">
                  <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
                    <BookOpen className="w-4 h-4 text-primary" /> Curated Resources
                  </h4>
                  
                  <div className="grid grid-cols-1 gap-2.5">
                    {/* Documentation Link */}
                    {parseJsonObject(selectedMilestone.resources).documentation && (
                      <a
                        href={`https://www.google.com/search?q=${encodeURIComponent(parseJsonObject(selectedMilestone.resources).documentation)}`}
                        target="_blank"
                        rel="noreferrer"
                        className="p-2.5 rounded-lg border border-border/50 hover:bg-muted/40 transition-colors flex items-center justify-between text-xs text-muted-foreground"
                      >
                        <span className="flex items-center gap-2">
                          <BookOpen className="w-4 h-4 text-blue-500" />
                          <span>Official Documentation</span>
                        </span>
                        <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                      </a>
                    )}

                    {/* YouTube Channel/Topic Search */}
                    {parseJsonObject(selectedMilestone.resources).youtube && (
                      <a
                        href={`https://www.youtube.com/results?search_query=${encodeURIComponent(parseJsonObject(selectedMilestone.resources).youtube)}`}
                        target="_blank"
                        rel="noreferrer"
                        className="p-2.5 rounded-lg border border-border/50 hover:bg-muted/40 transition-colors flex items-center justify-between text-xs text-muted-foreground"
                      >
                        <span className="flex items-center gap-2">
                          <Youtube className="w-4 h-4 text-rose-500" />
                          <span>YouTube Tutorials</span>
                        </span>
                        <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                      </a>
                    )}

                    {/* Practice Platforms */}
                    {parseJsonObject(selectedMilestone.resources).practice && (
                      <a
                        href={`https://www.google.com/search?q=${encodeURIComponent(parseJsonObject(selectedMilestone.resources).practice)}`}
                        target="_blank"
                        rel="noreferrer"
                        className="p-2.5 rounded-lg border border-border/50 hover:bg-muted/40 transition-colors flex items-center justify-between text-xs text-muted-foreground"
                      >
                        <span className="flex items-center gap-2">
                          <GraduationCap className="w-4 h-4 text-emerald-500" />
                          <span>Practice Platform</span>
                        </span>
                        <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                      </a>
                    )}
                  </div>
                </div>

                <hr className="border-border/40" />

                {/* Progress Control Actions */}
                <div className="space-y-4">
                  {actionError && (
                    <div className="p-3 rounded-lg bg-rose-50 dark:bg-rose-950/20 border border-rose-100 dark:border-rose-900/40 text-xs text-rose-600 dark:text-rose-300">
                      {actionError}
                    </div>
                  )}

                  <Button
                    onClick={() => handleToggleMilestone(selectedMilestone.id, isMilestoneCompleted(selectedMilestone.id))}
                    disabled={isUpdating}
                    className={`w-full font-bold shadow-xs ${
                      isMilestoneCompleted(selectedMilestone.id) ? "bg-amber-600 hover:bg-amber-700" : "bg-emerald-600 hover:bg-emerald-700"
                    }`}
                  >
                    {isUpdating ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" /> Updating Progress...
                      </>
                    ) : isMilestoneCompleted(selectedMilestone.id) ? (
                      <>
                        <Clock className="w-4 h-4 mr-2" /> Mark as In-Complete
                      </>
                    ) : (
                      <>
                        <CheckCircle className="w-4 h-4 mr-2" /> Mark as Completed
                      </>
                    )}
                  </Button>
                </div>

              </CardContent>
            </Card>
          ) : (
            <div className="h-full border border-dashed border-border/80 rounded-2xl p-12 text-center text-xs text-muted-foreground flex flex-col items-center justify-center min-h-[300px] space-y-2">
              <Compass className="w-8 h-8 text-muted-foreground/60 animate-pulse" />
              <p className="font-semibold text-slate-700 dark:text-slate-300">Milestone Inspector</p>
              <p className="max-w-[240px] leading-relaxed">Select any unlocked milestone node on the left to preview learning assets and check complete.</p>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
