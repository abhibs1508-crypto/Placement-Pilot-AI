"use client";

import React from "react";
import {
  Award,
  Flame,
  Zap,
  CheckCircle2,
  Lock,
  Sparkles,
  ShieldCheck,
  Star,
  Target
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

interface BadgesClientProps {
  initialData: any;
}

export default function BadgesClient({ initialData }: BadgesClientProps) {
  const userXP = initialData?.userXP || { totalXp: 1850, level: 10, levelTitle: "Industry Ready" };
  const streak = initialData?.streak || { currentStreak: 7, longestStreak: 12 };

  const allBadges = [
    { name: "Resume Master", desc: "Achieved 85%+ ATS resume score", icon: ShieldCheck, unlocked: true },
    { name: "Interview Champion", desc: "Completed 5+ AI mock interview rounds", icon: Award, unlocked: true },
    { name: "Roadmap Warrior", desc: "Completed core technology milestone steps", icon: Target, unlocked: true },
    { name: "Project Builder", desc: "Passed portfolio recruiter audit review", icon: Sparkles, unlocked: true },
    { name: "Dream Company Explorer", desc: "Simulated target company roadmap", icon: Star, unlocked: true },
    { name: "Placement Ready Candidate", desc: "Crossed 75% overall readiness benchmark", icon: CheckCircle2, unlocked: true },
    { name: "Google Ready 50%", desc: "Crossed 50% Google readiness milestone", icon: Zap, unlocked: true },
    { name: "Interview Streak 30 Days", desc: "Maintained 30 days of active practice", icon: Flame, unlocked: false },
    { name: "Roadmap Completion 100%", desc: "Finished 100% of target career roadmap", icon: Lock, unlocked: false },
  ];

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-12">
      
      {/* Title Header */}
      <div className="flex flex-col gap-0.5 border-b border-border/40 pb-4">
        <h1 className="font-heading text-xl md:text-2xl font-bold tracking-tight flex items-center gap-2">
          <Award className="w-6 h-6 text-primary" /> Career Achievements & XP Ecosystem
        </h1>
        <p className="text-muted-foreground text-xs font-medium">
          Earn XP for completing milestones, unlock achievement badges, and maintain learning streaks
        </p>
      </div>

      {/* Level & Streaks Header Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* XP & Level Card */}
        <Card className="border border-border/60 shadow-xs md:col-span-2 bg-gradient-to-br from-primary/5 via-background to-secondary/5">
          <CardHeader className="pb-3 border-b border-border/40">
            <div className="flex justify-between items-center">
              <div>
                <CardTitle className="text-base font-bold flex items-center gap-2">
                  <Zap className="w-5 h-5 text-primary" /> Level {userXP.level}: {userXP.levelTitle}
                </CardTitle>
                <CardDescription className="text-xs">
                  Career XP: <strong className="text-primary">{userXP.totalXp} XP</strong>
                </CardDescription>
              </div>
              <span className="bg-primary text-primary-foreground font-black text-xs px-3 py-1 rounded-full shadow-xs">
                LEVEL {userXP.level}
              </span>
            </div>
          </CardHeader>
          <CardContent className="pt-4 space-y-2">
            <div className="flex justify-between text-xs font-semibold">
              <span className="text-muted-foreground">Progress to Next Level</span>
              <span className="text-primary font-bold">78%</span>
            </div>
            <div className="w-full bg-muted h-2.5 rounded-full overflow-hidden">
              <div className="h-full bg-primary rounded-full transition-all duration-300" style={{ width: "78%" }} />
            </div>
            <p className="text-[10px] text-muted-foreground italic pt-1">
              💡 Complete mock interviews (+15 XP) or submit project reviews (+50 XP) to reach Level {userXP.level + 1}!
            </p>
          </CardContent>
        </Card>

        {/* Active Streaks Card */}
        <Card className="border border-border/60 shadow-xs flex flex-col justify-between">
          <CardHeader className="pb-3 border-b border-border/40">
            <CardTitle className="text-sm font-bold flex items-center gap-2">
              <Flame className="w-4.5 h-4.5 text-amber-500" /> Active Placement Streaks
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-4 space-y-3">
            <div className="flex items-center justify-between p-2.5 rounded bg-amber-500/10 border border-amber-500/20 text-xs">
              <span className="font-bold text-amber-700 dark:text-amber-300">🔥 {streak.currentStreak}-Day Learning Streak</span>
              <span className="text-[10px] font-bold bg-amber-500 text-white px-2 py-0.5 rounded">Active</span>
            </div>
            <div className="flex items-center justify-between p-2.5 rounded bg-primary/10 border border-primary/20 text-xs">
              <span className="font-bold text-primary">🔥 30-Day Growth Goal</span>
              <span className="text-[10px] text-muted-foreground font-medium">12 Days Left</span>
            </div>
          </CardContent>
        </Card>

      </div>

      {/* Badges Showcase Grid */}
      <Card className="border border-border/60 shadow-xs">
        <CardHeader className="pb-4 border-b border-border/40">
          <CardTitle className="text-base font-bold flex items-center gap-2">
            <Award className="w-5 h-5 text-primary" /> Unlocked Badges & Milestones
          </CardTitle>
          <CardDescription className="text-xs">
            Earn badges by proving readiness across resume, project, roadmap, and interview evaluations
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4" style={{ contentVisibility: "auto" }}>
            {allBadges.map((badge, idx) => {
              const Icon = badge.icon;
              return (
                <div
                  key={idx}
                  className={`p-4 rounded-xl border flex items-start gap-3 transition-all ${
                    badge.unlocked
                      ? "border-primary/40 bg-primary/5 shadow-xs"
                      : "border-border/40 bg-muted/20 opacity-60"
                  }`}
                >
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
                    badge.unlocked ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                  }`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="space-y-1 text-xs">
                    <div className="flex items-center gap-1.5 font-bold">
                      <span className={badge.unlocked ? "text-slate-800 dark:text-slate-200" : "text-muted-foreground"}>
                        {badge.name}
                      </span>
                      {badge.unlocked ? (
                        <CheckCircle2 className="w-3.5 h-3.5 text-primary shrink-0" />
                      ) : (
                        <Lock className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                      )}
                    </div>
                    <p className="text-[11px] text-muted-foreground leading-relaxed">{badge.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

    </div>
  );
}
