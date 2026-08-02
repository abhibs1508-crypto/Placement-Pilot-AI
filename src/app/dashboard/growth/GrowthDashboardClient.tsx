"use client";

import React, { useState, useEffect } from "react";
import {
  Zap,
  Loader2,
  AlertTriangle,
  Award,
  Sparkles,
  TrendingUp,
  LineChart,
  Calendar,
  CheckCircle2,
  ArrowRight,
  ShieldCheck,
  TrendingDown,
  Layers,
  Users,
  Timer
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { getGrowthIntelligenceAction } from "@/lib/actions/growth";

export default function GrowthDashboardClient() {
  const [report, setReport] = useState<any | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchReport = async () => {
      try {
        const result = await getGrowthIntelligenceAction();
        if (result.success && result.data) {
          setReport(result.data);
        } else {
          setError(result.error || "Failed to load growth intelligence snapshot.");
        }
      } catch (err: any) {
        setError(err.message || "Failed to call growth action.");
      } finally {
        setIsLoading(false);
      }
    };
    fetchReport();
  }, []);

  if (isLoading) {
    return (
      <div className="text-center p-24 space-y-3">
        <Loader2 className="w-8 h-8 text-primary animate-spin mx-auto" />
        <p className="text-xs text-muted-foreground italic font-semibold">
          AI Weekly Coach is compiling career snapshot summaries, trends, and next action priorities...
        </p>
      </div>
    );
  }

  if (error || !report) {
    return (
      <div className="p-6 rounded-lg bg-rose-50 dark:bg-rose-950/20 border border-rose-100 dark:border-rose-900/40 text-center space-y-3 max-w-md mx-auto">
        <AlertTriangle className="w-8 h-8 text-rose-500 mx-auto" />
        <h4 className="text-sm font-bold text-rose-800 dark:text-rose-200">Retrieval Failed</h4>
        <p className="text-xs text-rose-600 dark:text-rose-300">
          {error || "Failed to retrieve growth center analytics. Please verify your profile settings."}
        </p>
        <Button size="sm" onClick={() => window.location.reload()} className="font-bold">
          Retry Sync
        </Button>
      </div>
    );
  }

  const {
    snapshots = [],
    latestSnap = {},
    insights = {},
    predictions = {},
    weeklyReport = {},
    benchmarks = {},
    nextActions = [],
    competitiveAdvantage = [],
    heatmap = []
  } = report;

  // Color helper for progress heatmap
  const getProgressColor = (score: number) => {
    if (score >= 80) return "bg-emerald-500 text-emerald-600";
    if (score >= 60) return "bg-amber-500 text-amber-600";
    return "bg-rose-500 text-rose-600";
  };

  const getHeatmapColor = (score: number) => {
    if (score >= 80) return "bg-emerald-500";
    if (score >= 60) return "bg-amber-500";
    return "bg-rose-500";
  };

  const getPercentileColor = (score: number) => {
    if (score >= 85) return "text-emerald-500";
    if (score >= 70) return "text-blue-500";
    if (score >= 50) return "text-amber-500";
    return "text-rose-500";
  };

  // SVG Line Chart builder parameters
  const svgWidth = 500;
  const svgHeight = 160;
  const chartPoints = snapshots.map((s: any, idx: number) => {
const denominator = Math.max(snapshots.length - 1, 1);

const x =
  (idx / denominator) * (svgWidth - 40) + 20;   
const score = Number(s.overallScore ?? 0);

const y =
  svgHeight -
  (score / 100) *
  (svgHeight - 40) -
  20;    return { x, y, score: s.overallScore, date: s.date };
  });

  const linePath = chartPoints.map((p: any, idx: number) => 
    `${idx === 0 ? "M" : "L"} ${p.x} ${p.y}`
  ).join(" ");

  const areaPath = chartPoints.length > 0
    ? `${linePath} L ${chartPoints[chartPoints.length - 1].x} ${svgHeight - 20} L ${chartPoints[0].x} ${svgHeight - 20} Z`
    : "";

  return (
    <div className="space-y-6">
      
      {/* 1. OVERVIEW SNAPSHOT CARDS */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4" style={{ contentVisibility: "auto" }}>
        
        {/* Resume Score */}
        <Card className="border border-border/60 shadow-xs p-4 flex flex-col justify-between text-center bg-card/90">
          <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest block">Resume Score</span>
          <span className="text-2xl font-black font-sans my-2 text-primary">{latestSnap.resumeScore}%</span>
          <div className="w-full bg-muted h-1 rounded-full overflow-hidden">
            <div className="h-full bg-primary rounded-full" style={{
  width: `${Number(
    latestSnap?.resumeScore ?? 0
  )}%`
}} />
          </div>
        </Card>

        {/* Placement Readiness */}
        <Card className="border border-border/60 shadow-xs p-4 flex flex-col justify-between text-center bg-card/90">
          <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest block">Placement Readiness</span>
          <span className="text-2xl font-black font-sans my-2 text-primary">{latestSnap.placementReadiness}%</span>
          <div className="w-full bg-muted h-1 rounded-full overflow-hidden">
            <div className="h-full bg-primary rounded-full" style={{ width: `${latestSnap.placementReadiness}%` }} />
          </div>
        </Card>

        {/* Interview Readiness */}
        <Card className="border border-border/60 shadow-xs p-4 flex flex-col justify-between text-center bg-card/90">
          <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest block">Interview Readiness</span>
          <span className="text-2xl font-black font-sans my-2 text-primary">{latestSnap.interviewReadiness}%</span>
          <div className="w-full bg-muted h-1 rounded-full overflow-hidden">
            <div className="h-full bg-primary rounded-full" style={{ width: `${latestSnap.interviewReadiness}%` }} />
          </div>
        </Card>

        {/* Portfolio Strength */}
        <Card className="border border-border/60 shadow-xs p-4 flex flex-col justify-between text-center bg-card/90">
          <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest block">Portfolio Strength</span>
          <span className="text-2xl font-black font-sans my-2 text-primary">{latestSnap.portfolioStrength}%</span>
          <div className="w-full bg-muted h-1 rounded-full overflow-hidden">
            <div className="h-full bg-primary rounded-full" style={{ width: `${latestSnap.portfolioStrength}%` }} />
          </div>
        </Card>

        {/* Roadmap Progress */}
        <Card className="border border-border/60 shadow-xs p-4 flex flex-col justify-between text-center bg-card/90 col-span-2 lg:col-span-1">
          <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest block">Roadmap Progress</span>
          <span className="text-2xl font-black font-sans my-2 text-primary">{latestSnap.roadmapProgress}%</span>
          <div className="w-full bg-muted h-1 rounded-full overflow-hidden">
            <div className="h-full bg-primary rounded-full" style={{ width: `${latestSnap.roadmapProgress}%` }} />
          </div>
        </Card>

      </div>

      {/* 2. SPLIT LAYOUT FOR COACHING & TRENDS */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Side: Growth Coach Insights & Trends (8 cols) */}
        <div className="lg:col-span-8 space-y-6">
          
          {/* AI Growth Coach Card */}
          <Card className="border border-border/60 shadow-sm bg-gradient-to-br from-primary/5 via-transparent to-transparent">
            <CardHeader className="pb-3 border-b border-border/40">
              <CardTitle className="text-sm font-bold flex items-center gap-2">
                <Sparkles className="w-4.5 h-4.5 text-primary" /> AI Career Growth Coach Insights
              </CardTitle>
              <CardDescription className="text-xs">
                Real-time commentary explaining metrics changes and action directions
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-4 space-y-4 text-xs leading-relaxed">
              
              <div className="p-3.5 rounded-lg bg-muted/30 border border-border/40 font-medium text-slate-800 dark:text-slate-200">
                ⚡ <strong>Score Dynamics:</strong> {insights.scoreChangeReason}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                {/* Strengths */}
                <div className="space-y-1.5">
                  <strong className="text-emerald-600 dark:text-emerald-400">Current Advantages:</strong>
                  <ul className="list-disc pl-4 space-y-0.5 text-muted-foreground">
                    {insights.strengths?.map((s: string, idx: number) => <li key={idx}>{s}</li>)}
                  </ul>
                </div>

                {/* Bottlenecks */}
                <div className="space-y-1.5">
                  <strong className="text-rose-600 dark:text-rose-400">Core Bottlenecks:</strong>
                  <ul className="list-disc pl-4 space-y-0.5 text-muted-foreground">
                    {insights.bottlenecks?.map((b: string, idx: number) => <li key={idx}>{b}</li>)}
                  </ul>
                </div>
              </div>

            </CardContent>
          </Card>

          {/* SVG Line/Area Chart */}
          <Card className="border border-border/60 shadow-xs">
            <CardHeader className="pb-2 border-b border-border/40">
              <CardTitle className="text-sm font-bold flex items-center gap-2">
                <LineChart className="w-4.5 h-4.5 text-primary" /> Portfolio Readiness Progress Trend
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="relative w-full h-[180px]">
                <svg className="w-full h-full" viewBox={`0 0 ${svgWidth} ${svgHeight}`} preserveAspectRatio="none">
                  {/* Grid background lines */}
                  <line x1="20" y1="20" x2={svgWidth - 20} y2="20" className="stroke-border/40" strokeWidth="1" strokeDasharray="3" />
                  <line x1="20" y1="70" x2={svgWidth - 20} y2="70" className="stroke-border/40" strokeWidth="1" strokeDasharray="3" />
                  <line x1="20" y1="120" x2={svgWidth - 20} y2="120" className="stroke-border/40" strokeWidth="1" strokeDasharray="3" />
                  <line x1="20" y1={svgHeight - 20} x2={svgWidth - 20} y2={svgHeight - 20} className="stroke-border/60" strokeWidth="1.5" />

                  {/* Gradient Area under line */}
                  {areaPath && (
                    <path d={areaPath} className="fill-primary/5" />
                  )}

                  {/* Connecting Line */}
                  {linePath && (
                    <path d={linePath} fill="none" className="stroke-primary" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                  )}

                  {/* Bullet nodes */}
                  {chartPoints.map((p: any, idx: number) => (
                    <g key={idx}>
                      <circle cx={p.x} cy={p.y} r="5" className="fill-primary stroke-background" strokeWidth="2" />
                      <text x={p.x} y={p.y - 10} className="text-[10px] font-bold fill-slate-700 dark:fill-slate-300" textAnchor="middle">
                        {p.score}%
                      </text>
                      <text x={p.x} y={svgHeight - 4} className="text-[8px] font-bold fill-muted-foreground" textAnchor="middle">
                        {p.date}
                      </text>
                    </g>
                  ))}
                </svg>
              </div>
            </CardContent>
          </Card>

        </div>

        {/* Right Side: Weakness Heatmap & Predictions (4 cols) */}
        <div className="lg:col-span-4 space-y-6">
          
          {/* Weakness Heatmap */}
          <Card className="border border-border/60 shadow-xs h-full flex flex-col justify-between">
            <CardHeader className="pb-3 border-b border-border/40">
              <CardTitle className="text-sm font-bold flex items-center gap-2">
                <Layers className="w-4.5 h-4.5 text-primary" /> Domain Skill Heatmap
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-4 space-y-3.5" style={{ contentVisibility: "auto" }}>
              {heatmap.map((h: any, idx: number) => (
                <div key={idx} className="space-y-1 text-xs">
                  <div className="flex justify-between font-bold">
                    <span className="text-slate-700 dark:text-slate-300">{h.skill}</span>
                    <span className="text-primary">{h.score}%</span>
                  </div>
                  <div className="w-full bg-muted h-2 rounded-full overflow-hidden">
                    <div className={`h-full rounded-full transition-all duration-300 ${getHeatmapColor(h.score)}`} style={{ width: `${h.score}%` }} />
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

        </div>

      </div>

      {/* 3. PLACEMENT PREDICTIONS & BENCHMARKS SPLIT */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Predictions */}
        <Card className="border border-border/60 shadow-xs flex flex-col justify-between">
          <CardHeader className="pb-3 border-b border-border/40">
            <CardTitle className="text-sm font-bold flex items-center gap-2">
              <Timer className="w-4.5 h-4.5 text-primary" /> AI Placement Predictions
            </CardTitle>
            <CardDescription className="text-xs">
              Probability indexes based on portfolio diversity and interview grades
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-4 space-y-4 text-xs">
            <div className="grid grid-cols-2 gap-3 font-semibold" style={{ contentVisibility: "auto" }}>
              <div className="p-3 bg-muted/30 rounded border border-border/30 text-center space-y-1">
                <span className="text-[9px] uppercase tracking-wider text-muted-foreground block">Startup Readiness</span>
                <span className="text-base font-black text-slate-800 dark:text-slate-200">{predictions.startupReadiness}%</span>
              </div>
              <div className="p-3 bg-muted/30 rounded border border-border/30 text-center space-y-1">
                <span className="text-[9px] uppercase tracking-wider text-muted-foreground block">Service Readiness</span>
                <span className="text-base font-black text-slate-800 dark:text-slate-200">{predictions.serviceReadiness}%</span>
              </div>
              <div className="p-3 bg-muted/30 rounded border border-border/30 text-center space-y-1">
                <span className="text-[9px] uppercase tracking-wider text-muted-foreground block">Product Company</span>
                <span className="text-base font-black text-slate-800 dark:text-slate-200">{predictions.productReadiness}%</span>
              </div>
              <div className="p-3 bg-muted/30 rounded border border-border/30 text-center space-y-1">
                <span className="text-[9px] uppercase tracking-wider text-muted-foreground block">Tier 1 Product</span>
                <span className="text-base font-black text-slate-800 dark:text-slate-200">{predictions.tier1Readiness}%</span>
              </div>
            </div>

            {/* expected progression */}
            <div className="p-3 bg-primary/5 rounded-lg border border-primary/20 leading-relaxed text-muted-foreground font-semibold italic">
              🔮 <strong>Estimated Timeline:</strong> With targeted next action completion, overall readiness is projected to reach <span className="text-primary font-bold">{predictions.expectedReadiness}%</span> in approximately <span className="text-primary font-bold">{predictions.estimatedDays} Days</span>.
            </div>
          </CardContent>
        </Card>

        {/* Benchmarking */}
        <Card className="border border-border/60 shadow-xs flex flex-col justify-between">
          <CardHeader className="pb-3 border-b border-border/40">
            <CardTitle className="text-sm font-bold flex items-center gap-2">
              <Users className="w-4.5 h-4.5 text-primary" /> Career Benchmarking
            </CardTitle>
            <CardDescription className="text-xs">
              Percentile rank compared to candidates targetting: <strong>{benchmarks.targetDomain}</strong>
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-4 space-y-5 text-xs">
            <div className="flex items-center gap-4 border-b border-border/30 pb-3">
              <div className="text-3xl font-black font-sans text-primary">
                {benchmarks.percentile}th
              </div>
              <p className="text-[11px] text-muted-foreground font-semibold">
                You are ahead of <strong>{benchmarks.percentile}%</strong> of candidates aiming for {benchmarks.targetDomain} roles.
              </p>
            </div>

            <div className="space-y-2.5 font-bold" style={{ contentVisibility: "auto" }}>
              <div className="flex justify-between">
                <span className="text-slate-600">Average Candidate Score:</span>
                <span>{benchmarks.avgScore}%</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Top 50% Candidates:</span>
                <span>{benchmarks.top50Score}%</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Top 10% Candidates:</span>
                <span>{benchmarks.top10Score}%</span>
              </div>
            </div>
          </CardContent>
        </Card>

      </div>

      {/* 4. ACTIONS & WEEKLY REPORT SPLIT */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Next Action items */}
        <Card className="border border-border/60 shadow-xs flex flex-col justify-between bg-gradient-to-br from-primary/5 to-transparent">
          <CardHeader className="pb-3 border-b border-border/40">
            <CardTitle className="text-sm font-bold flex items-center gap-2">
              <Zap className="w-4.5 h-4.5 text-primary" /> Top Priority Action Roadmaps
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-4 space-y-4 text-xs font-semibold">
            {nextActions.map((act: any, idx: number) => (
              <div key={idx} className="flex gap-3.5 items-start">
                <div className="w-5 h-5 rounded-full bg-primary text-primary-foreground font-sans font-bold flex items-center justify-center shrink-0 text-[10px]">
                  {idx + 1}
                </div>
                <div className="space-y-1">
                  <p className="text-slate-800 dark:text-slate-200 leading-relaxed">{act.action}</p>
                  <span className="inline-block text-[9px] bg-emerald-500/10 text-emerald-600 font-bold px-2 py-0.5 rounded">
                    Impact: {act.impact}
                  </span>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Weekly Report & Advantanges */}
        <Card className="border border-border/60 shadow-xs flex flex-col justify-between">
          <CardHeader className="pb-3 border-b border-border/40">
            <CardTitle className="text-sm font-bold flex items-center gap-2">
              <CheckCircle2 className="w-4.5 h-4.5 text-primary" /> Weekly Summary & Competitive Advantage
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-4 space-y-4 text-xs leading-relaxed">
            
            <p className="text-muted-foreground italic font-medium">
              "{weeklyReport.summary}"
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-border/20">
              
              <div className="space-y-1.5">
                <strong className="text-slate-800 dark:text-slate-200">Weekly Milestones:</strong>
                <ul className="list-disc pl-4 space-y-0.5 text-muted-foreground">
                  {weeklyReport.milestones?.map((m: string, idx: number) => <li key={idx}>{m}</li>)}
                </ul>
              </div>

              <div className="space-y-1.5">
                <strong className="text-slate-800 dark:text-slate-200">Competitive Advantages:</strong>
                <ul className="list-disc pl-4 space-y-0.5 text-muted-foreground">
                  {competitiveAdvantage?.map((c: string, idx: number) => <li key={idx}>{c}</li>)}
                </ul>
              </div>

            </div>

          </CardContent>
        </Card>

      </div>

      {/* 5. CAREER MILESTONE TIMELINE */}
      <Card className="border border-border/60 shadow-xs">
        <CardHeader className="pb-3 border-b border-border/40">
          <CardTitle className="text-sm font-bold flex items-center gap-2">
            <ShieldCheck className="w-4.5 h-4.5 text-primary" /> Complete Placement Journey Timeline
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-6 overflow-x-auto">
          <div className="flex items-center justify-between min-w-[700px] text-[10px] font-bold py-2">
            
            <div className="flex flex-col items-center gap-1.5 text-emerald-500">
              <CheckCircle2 className="w-5.5 h-5.5 fill-emerald-50 text-emerald-500" />
              <span>Resume Audit</span>
            </div>

            <div className="w-full h-1 bg-emerald-500" />

            <div className="flex flex-col items-center gap-1.5 text-emerald-500">
              <CheckCircle2 className="w-5.5 h-5.5 fill-emerald-50 text-emerald-500" />
              <span>Domain Recommendations</span>
            </div>

            <div className="w-full h-1 bg-emerald-500" />

            <div className="flex flex-col items-center gap-1.5 text-emerald-500">
              <CheckCircle2 className="w-5.5 h-5.5 fill-emerald-50 text-emerald-500" />
              <span>Job Match</span>
            </div>

            <div className="w-full h-1 bg-emerald-500" />

            <div className="flex flex-col items-center gap-1.5 text-emerald-500">
              <CheckCircle2 className="w-5.5 h-5.5 fill-emerald-50 text-emerald-500" />
              <span>Readiness Diagnostic</span>
            </div>

            <div className="w-full h-1 bg-emerald-500" />

            <div className="flex flex-col items-center gap-1.5 text-emerald-500">
              <CheckCircle2 className="w-5.5 h-5.5 fill-emerald-50 text-emerald-500" />
              <span>Learning Roadmaps</span>
            </div>

            <div className="w-full h-1 bg-emerald-500" />

            <div className="flex flex-col items-center gap-1.5 text-emerald-500">
              <CheckCircle2 className="w-5.5 h-5.5 fill-emerald-50 text-emerald-500" />
              <span>Mock Interviews</span>
            </div>

            <div className="w-full h-1 bg-emerald-500" />

            <div className="flex flex-col items-center gap-1.5 text-emerald-500">
              <CheckCircle2 className="w-5.5 h-5.5 fill-emerald-50 text-emerald-500" />
              <span>Project Portfolio</span>
            </div>

            <div className="w-full h-1 bg-muted" />

            <div className="flex flex-col items-center gap-1.5 text-muted-foreground">
              <span className="w-5 h-5 rounded-full border-2 border-border/80 flex items-center justify-center font-sans text-[9px] font-bold">
                8
              </span>
              <span>Placement Ready</span>
            </div>

          </div>
        </CardContent>
      </Card>

    </div>
  );
}
