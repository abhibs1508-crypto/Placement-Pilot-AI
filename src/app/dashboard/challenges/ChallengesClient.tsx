"use client";

import React, { useState } from "react";
import {
  Target,
  CheckCircle2,
  Zap,
  Award,
  Layers,
  Sparkles
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

interface ChallengesClientProps {
  initialData: any;
}

export default function ChallengesClient({ initialData }: ChallengesClientProps) {
  const [challenges, setChallenges] = useState<any[]>(
    initialData?.weeklyChallenges || [
      { id: "1", title: "Complete 3 Mock Interviews", description: "Practice voice or text interviews", category: "Interview", xpReward: 50, progress: 66, completed: false },
      { id: "2", title: "Finish React Milestone", description: "Complete React concepts in active roadmap", category: "Roadmap", xpReward: 40, progress: 100, completed: true },
      { id: "3", title: "Upload New Project Audit", description: "Submit portfolio code for recruiter audit", category: "Projects", xpReward: 100, progress: 0, completed: false }
    ]
  );

  const mission = initialData?.mission || {
    missionName: "Become Full Stack Developer",
    targetDomain: "Full Stack",
    progress: 75,
    subGoals: [
      { title: "Master React & Next.js", completed: true },
      { title: "Build Scalable API Development", completed: true },
      { title: "Docker & Containerization", completed: true },
      { title: "AWS Cloud Deployment", completed: false }
    ]
  };

  const handleClaim = (id: string) => {
    setChallenges((prev) =>
      prev.map((c) => (c.id === id ? { ...c, completed: true, progress: 100 } : c))
    );
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-12">
      
      {/* Header */}
      <div className="flex flex-col gap-0.5 border-b border-border/40 pb-4">
        <h1 className="font-heading text-xl md:text-2xl font-bold tracking-tight flex items-center gap-2">
          <Target className="w-6 h-6 text-primary" /> Career Challenges & Missions
        </h1>
        <p className="text-muted-foreground text-xs font-medium">
          Complete weekly career challenges and mission milestones to unlock bonus XP and titles
        </p>
      </div>

      {/* Career Mission Overview */}
      <Card className="border-2 border-primary/30 shadow-xs bg-gradient-to-br from-primary/5 via-background to-transparent">
        <CardHeader className="pb-3 border-b border-border/40 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <CardTitle className="text-base font-bold flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-primary" /> Active Mission: {mission.missionName}
            </CardTitle>
            <CardDescription className="text-xs">
              Domain Track: <strong>{mission.targetDomain}</strong>
            </CardDescription>
          </div>
          <div className="text-left sm:text-right">
            <span className="text-[9px] uppercase tracking-wider text-muted-foreground block font-bold">Mission Completion</span>
            <span className="text-2xl font-black font-sans text-primary">{mission.progress}%</span>
          </div>
        </CardHeader>
        <CardContent className="pt-4 space-y-4">
          <div className="space-y-1">
            <div className="flex justify-between text-xs font-semibold">
              <span className="text-muted-foreground">Overall Mission Progress</span>
              <span>{mission.progress}%</span>
            </div>
            <div className="w-full bg-muted h-2 rounded-full overflow-hidden">
              <div className="h-full bg-primary rounded-full" style={{ width: `${mission.progress}%` }} />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            {mission.subGoals?.map((sub: any, idx: number) => (
              <div key={idx} className="p-3 border border-border/40 rounded-lg flex items-center gap-2 text-xs bg-muted/20">
                <CheckCircle2 className={`w-4 h-4 shrink-0 ${sub.completed ? "text-primary" : "text-muted-foreground"}`} />
                <span className={sub.completed ? "line-through text-muted-foreground" : "font-semibold text-slate-800 dark:text-slate-200"}>
                  {sub.title}
                </span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Weekly Challenges List */}
      <Card className="border border-border/60 shadow-xs">
        <CardHeader className="pb-3 border-b border-border/40">
          <CardTitle className="text-base font-bold flex items-center gap-2">
            <Zap className="w-5 h-5 text-primary" /> Weekly Career Challenges
          </CardTitle>
          <CardDescription className="text-xs">
            Complete challenges this week to earn bonus XP and climb leaderboards
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-6 space-y-4">
          {challenges.map((c) => (
            <div key={c.id} className="p-4 border border-border/60 rounded-xl space-y-3 bg-muted/10 hover:border-primary/40 transition-all">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-200">{c.title}</span>
                    <span className="bg-primary/10 text-primary text-[9px] font-bold px-2 py-0.5 rounded">
                      +{c.xpReward} XP
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5">{c.description}</p>
                </div>

                {c.completed ? (
                  <span className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-bold text-xs px-3 py-1 rounded-full border border-emerald-200 shrink-0">
                    ✓ Completed
                  </span>
                ) : (
                  <Button size="sm" onClick={() => handleClaim(c.id)} className="font-bold text-xs shrink-0">
                    Claim Reward
                  </Button>
                )}
              </div>

              {/* Progress bar */}
              <div className="space-y-1">
                <div className="flex justify-between text-[10px] text-muted-foreground font-semibold">
                  <span>Progress</span>
                  <span>{c.progress}%</span>
                </div>
                <div className="w-full bg-muted h-1.5 rounded-full overflow-hidden">
                  <div className="h-full bg-primary rounded-full" style={{ width: `${c.progress}%` }} />
                </div>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

    </div>
  );
}
