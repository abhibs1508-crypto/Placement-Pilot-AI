"use client";

import React, { useState } from "react";
import {
  Bot,
  Sparkles,
  TrendingUp,
  AlertTriangle,
  Zap,
  Activity,
  ArrowRight,
  HelpCircle,
  Loader2,
  CheckCircle2,
  Briefcase,
  Target
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { simulateWhatIfAction } from "@/lib/actions/careerAgent";

interface AgentDashboardClientProps {
  initialData: any;
}

export default function AgentDashboardClient({ initialData }: AgentDashboardClientProps) {
  const checkIn = initialData?.dailyCheckIn || {
    greeting: "Good Morning Candidate.",
    progressSummary: "Google readiness increased 2%. Target timeline remaining: 120 Days.",
    focusArea: "System Design & Distributed Architecture",
    recommendedTask: "Solve 3 System Design problems or build Docker Microservice",
    estimatedGain: "+1.5%",
    motivationQuote: "Consistency turns career goals into placement offers."
  };

  const health = initialData?.careerHealthBreakdown || {
    healthScore: 87,
    consistency: 85,
    prepScore: 80,
    skillGrowth: 92,
    projectActivity: 82
  };

  const decisionTasks = initialData?.decisionEngineTasks || [
    { id: "1", taskName: "Build Docker Microservice Project", category: "Project", impactGain: 3.5, reason: "Highest current placement bottleneck", status: "PENDING" },
    { id: "2", taskName: "Practice Voice Interview Round", category: "Interview", impactGain: 2.0, reason: "Improves confidence and speech clarity score", status: "PENDING" }
  ];

  const insights = initialData?.autonomousInsights || [
    "Resume ATS score improved to 88% following skills section update.",
    "Roadmap milestone completed: Next.js Server Components.",
    "Target Google readiness updated to 61% based on latest project audit."
  ];

  const whatIfList = initialData?.whatIfScenarios || [
    { action: "Finish Docker & Kubernetes Capstone", expectedGrowth: "+3.5%", salaryImpact: "+₹2.5L PA", readinessImpact: "Product Match +5%" },
    { action: "Complete 5 Voice Interview Rounds", expectedGrowth: "+2.8%", salaryImpact: "+₹1.8L PA", readinessImpact: "Tier 1 Match +4%" }
  ];

  // Custom What-If Simulator state
  const [customAction, setCustomAction] = useState("");
  const [customResult, setCustomResult] = useState<any | null>(null);
  const [isSimulating, setIsSimulating] = useState(false);

  const handleSimulateCustom = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customAction.trim()) return;

    setIsSimulating(true);
    try {
      const res = await simulateWhatIfAction(customAction);
      if (res.success && res.data) {
        setCustomResult(res.data);
      }
    } catch (err) {
      console.error("Simulation error:", err);
    } finally {
      setIsSimulating(false);
    }
  };

  return (
    <div className="space-y-8">
      
      {/* Daily Check-In Hero Card */}
      <Card className="border-2 border-primary/40 shadow-xs bg-gradient-to-br from-primary/10 via-background to-secondary/5">
        <CardHeader className="pb-3 border-b border-border/40 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <CardTitle className="text-lg font-black text-primary font-sans flex items-center gap-2">
              <Bot className="w-5 h-5" /> {checkIn.greeting}
            </CardTitle>
            <CardDescription className="text-xs">
              Focus Area Today: <strong>{checkIn.focusArea}</strong>
            </CardDescription>
          </div>
          <div className="text-left sm:text-right">
            <span className="text-[9px] uppercase tracking-wider text-muted-foreground block font-bold">Estimated Impact Gain</span>
            <span className="text-2xl font-black font-sans text-primary">{checkIn.estimatedGain}</span>
          </div>
        </CardHeader>
        <CardContent className="pt-4 space-y-3.5 text-xs">
          <p className="text-slate-800 dark:text-slate-200 font-medium leading-relaxed">
            {checkIn.progressSummary}
          </p>
          <div className="p-3.5 rounded-lg bg-background border border-primary/20 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-primary block">Recommended Priority Task</span>
              <span className="font-bold text-slate-800 dark:text-slate-200">{checkIn.recommendedTask}</span>
            </div>
            <Button size="sm" className="font-bold text-xs shrink-0 shadow-xs">
              Execute Task <ArrowRight className="w-3.5 h-3.5 ml-1" />
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* 2 COLS: CAREER HEALTH vs DECISION ENGINE */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Career Health Score (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          <Card className="border border-border/60 shadow-xs">
            <CardHeader className="pb-3 border-b border-border/40">
              <CardTitle className="text-sm font-bold flex items-center gap-2">
                <Activity className="w-4.5 h-4.5 text-primary" /> Career Health Index
              </CardTitle>
              <CardDescription className="text-xs">
                Aggregate score evaluating consistency, prep score, skill growth & project activity
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-6 space-y-5 text-xs font-semibold">
              <div className="text-center">
                <span className="text-4xl font-black font-sans text-primary">{health.healthScore}%</span>
                <span className="text-[10px] text-muted-foreground block font-bold uppercase tracking-wider mt-1">Excellent Career Health</span>
              </div>

              <div className="space-y-3">
                <div className="space-y-1">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Preparation Consistency</span>
                    <span>{health.consistency}%</span>
                  </div>
                  <div className="w-full bg-muted h-1.5 rounded-full overflow-hidden">
                    <div className="h-full bg-primary rounded-full" style={{ width: `${health.consistency}%` }} />
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Mock Prep Performance</span>
                    <span>{health.prepScore}%</span>
                  </div>
                  <div className="w-full bg-muted h-1.5 rounded-full overflow-hidden">
                    <div className="h-full bg-primary rounded-full" style={{ width: `${health.prepScore}%` }} />
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Skill Growth Acceleration</span>
                    <span>{health.skillGrowth}%</span>
                  </div>
                  <div className="w-full bg-muted h-1.5 rounded-full overflow-hidden">
                    <div className="h-full bg-primary rounded-full" style={{ width: `${health.skillGrowth}%` }} />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* AI Decision Engine Tasks (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          <Card className="border border-border/60 shadow-xs h-full flex flex-col justify-between">
            <CardHeader className="pb-3 border-b border-border/40">
              <CardTitle className="text-sm font-bold flex items-center gap-2">
                <Zap className="w-4.5 h-4.5 text-primary" /> AI Decision Engine Recommendations
              </CardTitle>
              <CardDescription className="text-xs">
                Actions prioritized strictly by highest impact gain on your placement readiness
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-4 space-y-3">
              {decisionTasks.map((t: any, idx: number) => (
                <div key={idx} className="p-3.5 border border-border/60 rounded-xl space-y-1.5 text-xs bg-muted/10 hover:border-primary/40 transition-all">
                  <div className="flex justify-between items-center font-bold">
                    <span className="text-slate-800 dark:text-slate-200">{t.taskName}</span>
                    <span className="bg-primary/10 text-primary text-[10px] px-2 py-0.5 rounded font-black">
                      +{t.impactGain}% Impact
                    </span>
                  </div>
                  <p className="text-muted-foreground text-[11px] italic">💡 {t.reason}</p>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

      </div>

      {/* WHAT-IF SIMULATOR & AUTONOMOUS INSIGHTS */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* What-If Simulator (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          <Card className="border border-border/60 shadow-xs">
            <CardHeader className="pb-3 border-b border-border/40">
              <CardTitle className="text-sm font-bold flex items-center gap-2">
                <HelpCircle className="w-4.5 h-4.5 text-primary" /> What-If Career Simulator
              </CardTitle>
              <CardDescription className="text-xs">
                Simulate hypothetical learning actions to project readiness growth and salary impacts
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-4 space-y-4">
              
              {/* Form */}
              <form onSubmit={handleSimulateCustom} className="flex gap-2">
                <input
                  type="text"
                  placeholder="e.g. What if I finish Docker? What if I learn GraphQL?"
                  value={customAction}
                  onChange={(e) => setCustomAction(e.target.value)}
                  className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-xs shadow-xs focus-visible:outline-hidden focus-visible:ring-1 focus-visible:ring-ring"
                />
                <Button type="submit" size="sm" disabled={isSimulating} className="font-bold text-xs shrink-0 shadow-xs">
                  {isSimulating ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : "Simulate Impact"}
                </Button>
              </form>

              {/* Simulation Result */}
              {customResult && (
                <div className="p-3.5 rounded-lg border border-primary/30 bg-primary/5 text-xs space-y-2 animate-in fade-in duration-300">
                  <div className="flex justify-between items-center font-bold text-primary">
                    <span>Action: "{customResult.action}"</span>
                    <span>{customResult.readinessGain} Readiness Gain</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-[11px] font-semibold text-slate-800 dark:text-slate-200">
                    <div>Salary Impact: <span className="text-emerald-500 font-bold">{customResult.salaryImpact}</span></div>
                    <div>Target Match: <span className="text-foreground">{customResult.targetCompanyImpact}</span></div>
                  </div>
                  <p className="text-[10px] text-muted-foreground italic leading-relaxed pt-1">{customResult.explanation}</p>
                </div>
              )}

              {/* Pre-calculated scenarios */}
              <div className="space-y-2 pt-2 border-t border-border/30">
                <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground block">
                  Featured Simulations
                </span>
                {whatIfList.map((w: any, idx: number) => (
                  <div key={idx} className="p-2.5 rounded bg-muted/20 border border-border/30 text-xs flex justify-between items-center">
                    <span className="font-semibold text-slate-800 dark:text-slate-200">{w.action}</span>
                    <span className="text-primary font-bold">{w.expectedGrowth}</span>
                  </div>
                ))}
              </div>

            </CardContent>
          </Card>
        </div>

        {/* Autonomous Insights (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          <Card className="border border-border/60 shadow-xs h-full flex flex-col justify-between">
            <CardHeader className="pb-3 border-b border-border/40">
              <CardTitle className="text-sm font-bold flex items-center gap-2">
                <Sparkles className="w-4.5 h-4.5 text-primary" /> What's New Since Your Last Visit
              </CardTitle>
              <CardDescription className="text-xs">
                Autonomous background progress updates detected across your profile
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-4 space-y-3">
              {insights.map((ins: string, idx: number) => (
                <div key={idx} className="p-3 rounded-lg border border-border/40 bg-muted/20 text-xs flex items-start gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-primary shrink-0 mt-0.5" />
                  <span className="leading-relaxed text-slate-800 dark:text-slate-200 font-medium">{ins}</span>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

      </div>

    </div>
  );
}
