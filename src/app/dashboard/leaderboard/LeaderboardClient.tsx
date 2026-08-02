"use client";

import React, { useState } from "react";
import {
  Trophy,
  Award,
  Zap,
  Shield,
  Loader2,
  Medal,
  UserCheck
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getLeaderboardAction } from "@/lib/actions/gamification";

interface LeaderboardClientProps {
  initialData: any[];
}

export default function LeaderboardClient({ initialData }: LeaderboardClientProps) {
  const categories = ["Overall", "Frontend", "AI", "Cloud", "Full Stack"];
  const [selectedCategory, setSelectedCategory] = useState("Overall");
  const [leaderboard, setLeaderboard] = useState<any[]>(initialData);
  const [isLoading, setIsLoading] = useState(false);

  const handleSelectCategory = async (cat: string) => {
    setSelectedCategory(cat);
    setIsLoading(true);

    try {
      const res = await getLeaderboardAction(cat);
      if (res.success && res.data) {
        setLeaderboard(res.data);
      }
    } catch (err) {
      console.error("Failed to load leaderboard category:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const getRankBadge = (rank: number) => {
    if (rank === 1) return <Medal className="w-5 h-5 text-amber-500" />;
    if (rank === 2) return <Medal className="w-5 h-5 text-slate-400" />;
    if (rank === 3) return <Medal className="w-5 h-5 text-amber-700" />;
    return <span className="font-bold text-xs text-muted-foreground w-5 text-center">#{rank}</span>;
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-12">
      
      {/* Header */}
      <div className="flex flex-col gap-0.5 border-b border-border/40 pb-4">
        <h1 className="font-heading text-xl md:text-2xl font-bold tracking-tight flex items-center gap-2">
          <Trophy className="w-6 h-6 text-amber-500" /> Career Leaderboards
        </h1>
        <p className="text-muted-foreground text-xs font-medium">
          Benchmark your readiness, XP score, and interview rank against top candidates across target domains
        </p>
      </div>

      {/* Privacy Control Banner */}
      <div className="p-3.5 rounded-lg bg-primary/5 border border-primary/20 flex items-center justify-between text-xs font-semibold text-slate-800 dark:text-slate-200">
        <div className="flex items-center gap-2">
          <Shield className="w-4 h-4 text-primary shrink-0" />
          <span>🔒 Anonymous Handles Enabled — Your identity remains private on public candidate rankings.</span>
        </div>
        <span className="bg-primary/10 text-primary text-[10px] font-bold px-2 py-0.5 rounded border border-primary/20">
          PRIVACY ACTIVE
        </span>
      </div>

      {/* Category Tabs */}
      <div className="flex items-center gap-2 border-b border-border/40 pb-2 overflow-x-auto">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => handleSelectCategory(cat)}
            className={`px-4 py-2 rounded-md text-xs font-bold transition-all shrink-0 ${
              selectedCategory === cat
                ? "bg-primary text-primary-foreground shadow-xs"
                : "bg-muted/50 hover:bg-muted text-muted-foreground"
            }`}
          >
            {cat} Leaderboard
          </button>
        ))}
      </div>

      {/* Leaderboard Table / Cards */}
      <Card className="border border-border/60 shadow-xs">
        <CardHeader className="pb-3 border-b border-border/40">
          <CardTitle className="text-sm font-bold flex items-center gap-2">
            <Trophy className="w-4.5 h-4.5 text-amber-500" /> Top {selectedCategory} Candidates
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-4">
          {isLoading ? (
            <div className="py-12 text-center text-xs text-muted-foreground flex items-center justify-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin text-primary" /> Loading category rankings...
            </div>
          ) : (
            <div className="space-y-2">
              {leaderboard.map((item) => (
                <div
                  key={item.rank}
                  className={`p-3.5 rounded-lg border flex items-center justify-between transition-all ${
                    item.isCurrentUser
                      ? "border-primary bg-primary/10 font-bold shadow-xs"
                      : "border-border/40 hover:bg-muted/30"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="shrink-0 flex items-center justify-center">
                      {getRankBadge(item.rank)}
                    </div>
                    <div>
                      <div className="flex items-center gap-2 text-xs font-bold text-slate-800 dark:text-slate-200">
                        {item.handle}
                        {item.isCurrentUser && (
                          <span className="bg-primary text-primary-foreground text-[9px] font-black px-1.5 py-0.2 rounded">
                            YOU
                          </span>
                        )}
                      </div>
                      <span className="text-[10px] text-muted-foreground font-medium">{item.levelTitle}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-6 text-xs font-semibold">
                    <div className="text-right">
                      <span className="text-[9px] uppercase tracking-wider text-muted-foreground block font-bold">Readiness</span>
                      <span className="font-black text-primary font-sans">{item.readinessScore}%</span>
                    </div>
                    <div className="text-right hidden sm:block">
                      <span className="text-[9px] uppercase tracking-wider text-muted-foreground block font-bold">Total XP</span>
                      <span className="font-bold text-slate-800 dark:text-slate-200">{item.xp} XP</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

    </div>
  );
}
