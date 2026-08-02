"use client";

import React, { useState } from "react";
import {
  Users,
  Bell,
  Sparkles,
  Quote,
  TrendingUp,
  Award,
  Globe,
  Share2,
  Shield,
  CheckCircle2,
  Building2,
  Code,
  Layers
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

interface CommunityClientProps {
  initialData: any;
}

export default function CommunityClient({ initialData }: CommunityClientProps) {
  const careerFeed = initialData?.careerFeed || [
    "You gained +6 readiness points this week across React & Next.js skills!",
    "Unlocked Frontend Expert badge based on portfolio review audit.",
    "Your candidate profile is ahead of 82% of candidates targeting Full Stack roles.",
    "Google readiness updated to 58% following latest mock interview session."
  ];

  const dailyMotivation = initialData?.dailyMotivation || {
    quote: "Consistency is what transforms average effort into career excellence.",
    weeklyReviewText: "Great effort this week! You completed 4 milestone steps and practiced 2 mock interview rounds.",
    upcomingOpportunities: ["Off-Campus Software Engineer Hiring at Microsoft", "AWS Cloud Cloudathon Batch 2026"]
  };

  const communityInsights = initialData?.communityInsights || {
    popularSkills: ["React.js", "TypeScript", "Python", "AWS Docker", "PostgreSQL"],
    trendingDomains: ["Full Stack Development", "AI Systems Engineering", "DevOps & Cloud"],
    topProjects: ["Distributed Scalable Chat System", "AI Resume Parser & Optimizer", "URL Shortener Microservice"],
    mostSelectedCompanies: ["Google", "Microsoft", "Amazon", "Infosys", "Salesforce"]
  };

  const reputation = initialData?.reputation || { reputationScore: 780, tier: "Gold" };

  const [isPublic, setIsPublic] = useState(true);

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-12">
      
      {/* Header */}
      <div className="flex flex-col gap-0.5 border-b border-border/40 pb-4">
        <h1 className="font-heading text-xl md:text-2xl font-bold tracking-tight flex items-center gap-2">
          <Users className="w-6 h-6 text-primary" /> AI Career Feed & Community Insights
        </h1>
        <p className="text-muted-foreground text-xs font-medium">
          Personalized activity feeds, daily motivation quotes, community trends, and public journey profiles
        </p>
      </div>

      {/* Top 2 Cols: Motivation Engine vs AI Career Feed */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left: Motivation Engine (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          <Card className="border-2 border-primary/30 shadow-xs bg-gradient-to-br from-primary/5 via-background to-transparent">
            <CardHeader className="pb-3 border-b border-border/40">
              <CardTitle className="text-sm font-bold flex items-center gap-2">
                <Quote className="w-4.5 h-4.5 text-primary" /> AI Motivation Engine
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-4 space-y-4 text-xs">
              <div className="p-3.5 rounded-lg bg-background border border-primary/20 space-y-1">
                <span className="text-[9px] font-black uppercase tracking-wider text-primary block">Daily Focus Quote</span>
                <p className="italic font-semibold text-slate-800 dark:text-slate-200 leading-relaxed">
                  "{dailyMotivation.quote}"
                </p>
              </div>

              <div className="space-y-1">
                <strong className="text-slate-800 dark:text-slate-200">Weekly Goal Progress:</strong>
                <p className="text-muted-foreground leading-relaxed">{dailyMotivation.weeklyReviewText}</p>
              </div>

              <div className="space-y-1.5 border-t border-border/30 pt-3">
                <strong className="text-slate-800 dark:text-slate-200 block">Upcoming Hiring Opportunities:</strong>
                <ul className="space-y-1">
                  {dailyMotivation.upcomingOpportunities?.map((opp: string, idx: number) => (
                    <li key={idx} className="flex items-center gap-1.5 text-primary font-bold text-[11px]">
                      <Sparkles className="w-3 h-3 shrink-0" /> {opp}
                    </li>
                  ))}
                </ul>
              </div>
            </CardContent>
          </Card>

          {/* Reputation Card */}
          <Card className="border border-border/60 shadow-xs">
            <CardHeader className="pb-3 border-b border-border/40">
              <CardTitle className="text-sm font-bold flex items-center gap-2">
                <Award className="w-4.5 h-4.5 text-amber-500" /> Candidate Reputation Score
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-4 flex items-center justify-between text-xs font-semibold">
              <div>
                <span className="text-[10px] text-muted-foreground block font-bold">Reputation Score</span>
                <span className="text-2xl font-black font-sans text-primary">{reputation.reputationScore} PTS</span>
              </div>
              <span className="bg-amber-500/10 text-amber-600 border border-amber-200 dark:border-amber-900/40 text-xs font-bold px-3 py-1 rounded-full">
                {reputation.tier} Candidate Tier
              </span>
            </CardContent>
          </Card>
        </div>

        {/* Right: AI Career Feed (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          <Card className="border border-border/60 shadow-xs h-full flex flex-col justify-between">
            <CardHeader className="pb-3 border-b border-border/40">
              <CardTitle className="text-sm font-bold flex items-center gap-2">
                <Bell className="w-4.5 h-4.5 text-primary" /> Personalized AI Career Activity Feed
              </CardTitle>
              <CardDescription className="text-xs">
                Real-time activity milestones, score updates, and leaderboard progress notifications
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-4 space-y-3">
              {careerFeed.map((item: string, idx: number) => (
                <div key={idx} className="p-3 rounded-lg border border-border/40 bg-muted/20 flex items-start gap-3 text-xs">
                  <div className="w-6 h-6 rounded-full bg-primary/10 text-primary flex items-center justify-center shrink-0 mt-0.5">
                    <Sparkles className="w-3.5 h-3.5" />
                  </div>
                  <p className="font-medium leading-relaxed text-slate-800 dark:text-slate-200">{item}</p>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

      </div>

      {/* Community Insights & Public Journey Profile */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left: Community Insights (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          <Card className="border border-border/60 shadow-xs">
            <CardHeader className="pb-3 border-b border-border/40">
              <CardTitle className="text-sm font-bold flex items-center gap-2">
                <Globe className="w-4.5 h-4.5 text-primary" /> Global Placement Community Insights
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-4 space-y-4 text-xs" style={{ contentVisibility: "auto" }}>
              <div className="space-y-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground block">
                  Most Popular Technical Skills
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {communityInsights.popularSkills?.map((s: string, idx: number) => (
                    <span key={idx} className="bg-primary/10 text-primary text-[10px] font-bold px-2 py-0.5 rounded border border-primary/20">
                      {s}
                    </span>
                  ))}
                </div>
              </div>

              <div className="space-y-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground block">
                  Top Selected Dream Recruiters
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {communityInsights.mostSelectedCompanies?.map((c: string, idx: number) => (
                    <span key={idx} className="bg-muted px-2 py-0.5 rounded text-[10px] font-bold border border-border/30">
                      {c}
                    </span>
                  ))}
                </div>
              </div>

              <div className="space-y-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground block">
                  Top High-Appeal Projects
                </span>
                <ul className="list-disc pl-4 space-y-0.5 text-muted-foreground">
                  {communityInsights.topProjects?.map((p: string, idx: number) => <li key={idx}>{p}</li>)}
                </ul>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right: Public Journey Profile Preview (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          <Card className="border border-border/60 shadow-xs">
            <CardHeader className="pb-3 border-b border-border/40">
              <div className="flex justify-between items-center">
                <CardTitle className="text-sm font-bold flex items-center gap-2">
                  <Share2 className="w-4.5 h-4.5 text-primary" /> Placement Journey Profile
                </CardTitle>
                <Button size="sm" variant="outline" onClick={() => setIsPublic(!isPublic)} className="text-[10px] font-bold h-7">
                  {isPublic ? "Public Active" : "Private"}
                </Button>
              </div>
            </CardHeader>
            <CardContent className="pt-4 space-y-3 text-xs">
              <div className="p-3 rounded-lg border border-primary/20 bg-primary/5 space-y-1">
                <div className="flex justify-between items-center font-bold">
                  <span>Candidate Profile #1014</span>
                  <span className="text-[9px] uppercase tracking-wider text-primary">Public Ready</span>
                </div>
                <p className="text-[11px] text-muted-foreground">
                  Shows your achievements, verified badges, target readiness, and portfolio project reviews to recruiters.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

      </div>

    </div>
  );
}
