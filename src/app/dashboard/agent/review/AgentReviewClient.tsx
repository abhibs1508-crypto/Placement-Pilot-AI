"use client";

import React from "react";
import {
  Calendar,
  Award,
  AlertTriangle,
  TrendingUp,
  Sparkles,
  CheckCircle2
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

interface AgentReviewClientProps {
  initialData: any;
}

export default function AgentReviewClient({ initialData }: AgentReviewClientProps) {
  const weekly = initialData?.weeklyReview || {
    weeklyWins: [
      "Completed Next.js Server Actions milestone in roadmap",
      "Improved voice mock interview score to 78%",
      "Increased Google readiness by +2%"
    ],
    weaknesses: [
      "No cloud deployment experience (AWS/Docker)",
      "Low System Design practice count"
    ],
    progressSummary: "Great growth this week! Placement readiness grew by +3 points overall.",
    topPriorities: [
      "Build Docker microservice capstone project",
      "Practice System Design mock round"
    ]
  };

  const monthly = initialData?.monthlyReview || {
    growthSummary: "Over the past month, candidate placement readiness accelerated from 54% to 64%.",
    skillGains: ["React.js", "Next.js 15", "TypeScript", "Prisma ORM"],
    roadmapProgress: "Finished 3 out of 5 major career milestones (60% complete).",
    forecastChanges: "Projected placement probability increased from 75% to 85%."
  };

  return (
    <div className="space-y-8">
      
      {/* 2 COLS: WEEKLY REVIEW vs MONTHLY REVIEW */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left: Weekly Review (6 cols) */}
        <div className="lg:col-span-6 space-y-6">
          <Card className="border border-border/60 shadow-xs">
            <CardHeader className="pb-3 border-b border-border/40">
              <CardTitle className="text-sm font-bold flex items-center gap-2">
                <Calendar className="w-4.5 h-4.5 text-primary" /> AI Weekly Performance Review
              </CardTitle>
              <CardDescription className="text-xs">
                Automated weekly summary of wins, weaknesses, and priorities
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-4 space-y-4 text-xs">
              
              <div className="p-3 rounded-lg bg-primary/5 border border-primary/20 leading-relaxed font-semibold text-slate-800 dark:text-slate-200">
                "{weekly.progressSummary}"
              </div>

              {/* Weekly Wins */}
              <div className="space-y-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-500 block flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3" /> Weekly Wins
                </span>
                <ul className="list-disc pl-4 space-y-0.5 text-muted-foreground">
                  {weekly.weeklyWins?.map((w: string, idx: number) => <li key={idx}>{w}</li>)}
                </ul>
              </div>

              {/* Weaknesses */}
              <div className="space-y-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-rose-500 block flex items-center gap-1">
                  <AlertTriangle className="w-3 h-3" /> Weaknesses & Bottlenecks
                </span>
                <ul className="list-disc pl-4 space-y-0.5 text-muted-foreground">
                  {weekly.weaknesses?.map((wk: string, idx: number) => <li key={idx}>{wk}</li>)}
                </ul>
              </div>

            </CardContent>
          </Card>
        </div>

        {/* Right: Monthly Review (6 cols) */}
        <div className="lg:col-span-6 space-y-6">
          <Card className="border border-border/60 shadow-xs">
            <CardHeader className="pb-3 border-b border-border/40">
              <CardTitle className="text-sm font-bold flex items-center gap-2">
                <TrendingUp className="w-4.5 h-4.5 text-primary" /> AI Monthly Growth Review
              </CardTitle>
              <CardDescription className="text-xs">
                30-day cumulative progress, skill gains, and forecast changes
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-4 space-y-4 text-xs font-medium">
              
              <div className="space-y-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground block">
                  30-Day Growth Summary
                </span>
                <p className="text-slate-800 dark:text-slate-200 leading-relaxed font-semibold">{monthly.growthSummary}</p>
              </div>

              <div className="space-y-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground block">
                  Skills Mastered
                </span>
                <div className="flex flex-wrap gap-1">
                  {monthly.skillGains?.map((s: string, idx: number) => (
                    <span key={idx} className="bg-primary/10 text-primary text-[10px] font-bold px-2 py-0.5 rounded border border-primary/20">
                      {s}
                    </span>
                  ))}
                </div>
              </div>

              <div className="space-y-1 border-t border-border/30 pt-3">
                <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground block">
                  Forecast Probability Shift
                </span>
                <p className="text-emerald-500 font-bold">{monthly.forecastChanges}</p>
              </div>

            </CardContent>
          </Card>
        </div>

      </div>

    </div>
  );
}
