"use client";

import React, { useState, useEffect } from "react";
import {
  Sparkles,
  Loader2,
  AlertTriangle,
  Award,
  TrendingUp,
  DollarSign,
  Clock,
  ShieldCheck,
  Building,
  Target,
  Zap,
  HelpCircle,
  PlayCircle,
  FileText,
  Layers
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { getPlacementForecastAction } from "@/lib/actions/predictor";
import { safeNumeric, safeStrokeDashoffset } from "@/lib/utils";

export default function PredictorDashboardClient() {
  const [forecast, setForecast] = useState<any | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Growth simulator state
  const [completedSimulatedTasks, setCompletedSimulatedTasks] = useState<string[]>([]);

  useEffect(() => {
    const fetchForecast = async () => {
      try {
        const result = await getPlacementForecastAction();
        if (result.success && result.data) {
          setForecast(result.data);
        } else {
          setError(result.error || "Failed to compile predictive placement forecasts.");
        }
      } catch (err: any) {
        setError(err.message || "Failed to trigger prediction engine.");
      } finally {
        setIsLoading(false);
      }
    };
    fetchForecast();
  }, []);

  // Safe fallback normalized data extraction
  const rawForecast = forecast || {};
  const latestForecastObj = rawForecast.latestForecast || {};
  const salaryObj = rawForecast.latestSalary || rawForecast.salaryForecast || {};
  const timelineObj = rawForecast.timelineForecast || {};
  const companyReadinessObj = rawForecast.companyReadiness || {};

  // Root Cause Fix: Normalize probability with multi-level fallback & numeric guards
  const overallProbability = safeNumeric(
    latestForecastObj.overallProbability ?? rawForecast.placementProbability,
    65
  );

  const estimatedDays = safeNumeric(
    latestForecastObj.estimatedDays ?? timelineObj.estimatedDays,
    90
  );

  const currentReadiness = safeNumeric(
    timelineObj.currentReadiness ?? rawForecast.placementProbability,
    60
  );

  const targetReadiness = safeNumeric(timelineObj.targetReadiness, 95);

  const currentMinSalary = safeNumeric(salaryObj.currentMin, 4.5);
  const currentMaxSalary = safeNumeric(salaryObj.currentMax, 7.5);
  const roadmapMinSalary = safeNumeric(salaryObj.roadmapMin, 8.0);
  const roadmapMaxSalary = safeNumeric(salaryObj.roadmapMax, 12.0);
  const portfolioMinSalary = safeNumeric(salaryObj.portfolioMin, 14.0);
  const portfolioMaxSalary = safeNumeric(salaryObj.portfolioMax, 20.0);

  const companyReadiness = {
    startup: safeNumeric(companyReadinessObj.startup, 80),
    service: safeNumeric(companyReadinessObj.service, 85),
    product: safeNumeric(companyReadinessObj.product, 75),
    tier1Product: safeNumeric(companyReadinessObj.tier1Product, 65),
  };

  const riskFactors = Array.isArray(rawForecast.riskFactors) ? rawForecast.riskFactors : [];
  const companyMatches = Array.isArray(rawForecast.companyMatches) ? rawForecast.companyMatches : [];
  const growthSimulation = Array.isArray(rawForecast.growthSimulation) ? rawForecast.growthSimulation : [];
  const careerPathSuccessComparison = Array.isArray(rawForecast.careerPathSuccessComparison)
    ? rawForecast.careerPathSuccessComparison
    : [];
  const successBlueprint = Array.isArray(rawForecast.successBlueprint) ? rawForecast.successBlueprint : [];

  // Log prediction payload on load for debugging audit
  useEffect(() => {
    if (forecast) {
      console.log("[Predictor Engine Payload Audit]", {
        rawForecast: forecast,
        overallProbability,
        currentReadiness,
        estimatedDays,
        currentMinSalary,
        currentMaxSalary,
      });
    }
  }, [forecast, overallProbability, currentReadiness, estimatedDays, currentMinSalary, currentMaxSalary]);

  if (isLoading) {
    return (
      <div className="text-center p-24 space-y-3">
        <Loader2 className="w-8 h-8 text-primary animate-spin mx-auto" />
        <p className="text-xs text-muted-foreground italic font-semibold">
          AI Predictor is running simulations, salary forecast algorithms, and calculating company tier readiness...
        </p>
      </div>
    );
  }

  if (error || !forecast) {
    return (
      <div className="p-6 rounded-lg bg-rose-50 dark:bg-rose-950/20 border border-rose-100 dark:border-rose-900/40 text-center space-y-3 max-w-sm mx-auto">
        <AlertTriangle className="w-8 h-8 text-rose-500 mx-auto" />
        <h4 className="text-sm font-bold text-rose-800 dark:text-rose-200">Simulation Failed</h4>
        <p className="text-xs text-rose-600 dark:text-rose-300">
          {error || "Failed to retrieve forecasting data. Make sure you have uploaded and analyzed a resume first."}
        </p>
        <Button size="sm" onClick={() => window.location.reload()} className="font-bold">
          Retry Forecast
        </Button>
      </div>
    );
  }

  // Toggle tasks in the simulator
  const handleToggleSimulationTask = (taskName: string) => {
    if (completedSimulatedTasks.includes(taskName)) {
      setCompletedSimulatedTasks(completedSimulatedTasks.filter((t) => t !== taskName));
    } else {
      setCompletedSimulatedTasks([...completedSimulatedTasks, taskName]);
    }
  };

  // Calculate current simulated readiness with safe numeric addition
  const simulatedAddedImpact = completedSimulatedTasks.reduce((sum, taskName) => {
    const task = growthSimulation.find((t: any) => t.taskName === taskName);
    return sum + safeNumeric(task?.impact, 0);
  }, 0);

  const simulatedReadiness = Math.min(currentReadiness + simulatedAddedImpact, 100);

  // Color mappings
  const getRiskColor = (level: string) => {
    if (level === "High") return "text-rose-600 bg-rose-50 dark:bg-rose-950/20 border-rose-200 dark:border-rose-900/30";
    if (level === "Medium") return "text-amber-600 bg-amber-50 dark:bg-amber-950/20 border-amber-200 dark:border-amber-900/30";
    return "text-emerald-600 bg-emerald-50 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-900/30";
  };

  // Calculate SVG strokeDashoffset safely
  const strokeOffset = safeStrokeDashoffset(overallProbability, 40, 100, 65);

  return (
    <div className="space-y-6">
      
      {/* 1. TOP HIGHLIGHT ROWS (PROBABILITY GAUGE, SALARY FORECASTS & TIMELINE) */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        
        {/* Placement Probability Circular Gauge */}
        <Card className="md:col-span-4 border border-border/60 shadow-xs flex flex-col items-center justify-center p-6 text-center">
          <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest block mb-4">Placement Probability</span>
          <div className="relative w-36 h-36">
            <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
              <circle cx="50" cy="50" r="40" className="stroke-muted" strokeWidth="8" fill="transparent" />
              <circle
                cx="50"
                cy="50"
                r="40"
                className="stroke-primary"
                strokeWidth="8"
                fill="transparent"
                strokeDasharray={2 * Math.PI * 40}
                strokeDashoffset={strokeOffset}
                strokeLinecap="round"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-3xl font-black font-sans leading-none">{overallProbability}%</span>
              <span className="text-[8px] font-bold text-muted-foreground uppercase tracking-widest mt-1">Placement chances</span>
            </div>
          </div>
          <p className="text-[10px] text-muted-foreground italic font-semibold mt-4">
            Confidence score compiled based on complete portfolio footprints
          </p>
        </Card>

        {/* Expected Salary Forecast Progression */}
        <Card className="md:col-span-5 border border-border/60 shadow-xs flex flex-col justify-between">
          <CardHeader className="pb-2 border-b border-border/40">
            <CardTitle className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
              <DollarSign className="w-4 h-4 text-primary" /> Salary Potential Progression
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-4 space-y-4 text-xs font-semibold">
            
            {/* Current */}
            <div className="space-y-1">
              <div className="flex justify-between text-[11px]">
                <span className="text-slate-600">Current Potential:</span>
                <span className="text-slate-800 dark:text-slate-200">₹{currentMinSalary} LPA - ₹{currentMaxSalary} LPA</span>
              </div>
              <div className="w-full bg-muted h-1 rounded-full overflow-hidden">
                <div className="h-full bg-primary/40 rounded-full" style={{ width: "35%" }} />
              </div>
            </div>

            {/* After Roadmap */}
            <div className="space-y-1">
              <div className="flex justify-between text-[11px]">
                <span className="text-slate-600">After Roadmap Completion:</span>
                <span className="text-primary font-bold">₹{roadmapMinSalary} LPA - ₹{roadmapMaxSalary} LPA</span>
              </div>
              <div className="w-full bg-muted h-1 rounded-full overflow-hidden">
                <div className="h-full bg-primary rounded-full" style={{ width: "65%" }} />
              </div>
            </div>

            {/* After Portfolio */}
            <div className="space-y-1">
              <div className="flex justify-between text-[11px]">
                <span className="text-slate-600">After Portfolio Audits:</span>
                <span className="text-emerald-500 font-bold">₹{portfolioMinSalary} LPA - ₹{portfolioMaxSalary} LPA</span>
              </div>
              <div className="w-full bg-muted h-1 rounded-full overflow-hidden">
                <div className="h-full bg-emerald-500 rounded-full" style={{ width: "90%" }} />
              </div>
            </div>

          </CardContent>
        </Card>

        {/* Timeline Predictor */}
        <Card className="md:col-span-3 border border-border/60 shadow-xs flex flex-col justify-between">
          <CardHeader className="pb-2 border-b border-border/40">
            <CardTitle className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-primary" /> Readiness Timeline
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-6 text-center space-y-3 flex-grow flex flex-col justify-center">
            <div className="text-4xl font-black font-sans text-primary">
              {estimatedDays} Days
            </div>
            <p className="text-[11px] text-muted-foreground font-semibold max-w-[200px] mx-auto leading-relaxed">
              Estimated days remaining until you reach target readiness threshold of <strong>{targetReadiness}%</strong>.
            </p>
          </CardContent>
        </Card>

      </div>

      {/* 2. SPLIT LAYOUT (COMPANY TIER READY & RISK ANALYSES) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Side: Company match & Tier readiness (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* Company Match Matrix */}
          <Card className="border border-border/60 shadow-xs">
            <CardHeader className="pb-3 border-b border-border/40">
              <CardTitle className="text-sm font-bold flex items-center gap-2">
                <Building className="w-4.5 h-4.5 text-primary" /> Target Recruiter Match Matrix
              </CardTitle>
              <CardDescription className="text-xs">
                Expected alignment percentages calculated against major tech organizations
              </CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <div className="divide-y divide-border/40">
                {companyMatches.map((c: any, idx: number) => {
                  const matchPct = safeNumeric(c.matchPercentage, 50);
                  return (
                    <div key={idx} className="px-4.5 py-3.5 flex justify-between items-center text-xs hover:bg-muted/10 transition-colors">
                      <span className="font-bold text-slate-800 dark:text-slate-200">{c.companyName || "Tech Firm"}</span>
                      
                      <div className="flex items-center gap-3 w-40 sm:w-60">
                        <div className="w-full bg-muted h-1.5 rounded-full overflow-hidden">
                          <div className="h-full bg-primary rounded-full" style={{ width: `${Math.min(100, Math.max(0, matchPct))}%` }} />
                        </div>
                        <span className="font-black shrink-0 w-8 text-right">{matchPct}%</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          {/* Path Success comparison */}
          <Card className="border border-border/60 shadow-xs">
            <CardHeader className="pb-3 border-b border-border/40">
              <CardTitle className="text-sm font-bold flex items-center gap-2">
                <Target className="w-4.5 h-4.5 text-primary" /> Career Path Success Comparison
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0 overflow-x-auto">
              <table className="w-full text-xs text-left min-w-[500px]">
                <thead>
                  <tr className="bg-muted/30 text-slate-500 font-bold border-b border-border/40">
                    <th className="p-3">Path Option</th>
                    <th className="p-3 text-center">Probability</th>
                    <th className="p-3 text-center">Readiness</th>
                    <th className="p-3 text-center">Salary potential</th>
                    <th className="p-3 text-center">Demand</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/40">
                  {careerPathSuccessComparison.map((path: any, idx: number) => {
                    const prob = safeNumeric(path.placementProbability, 50);
                    const read = safeNumeric(path.readiness, 50);
                    return (
                      <tr key={idx} className="hover:bg-muted/10 transition-colors">
                        <td className="p-3 font-bold text-slate-800 dark:text-slate-200">{path.pathName || "General SDE"}</td>
                        <td className="p-3 text-center font-bold text-primary">{prob}%</td>
                        <td className="p-3 text-center">{read}%</td>
                        <td className="p-3 text-center text-muted-foreground">{path.salaryPotential || "High"}</td>
                        <td className="p-3 text-center">
                          <span className="bg-emerald-500/10 text-emerald-600 px-1.5 py-0.5 rounded text-[10px] font-bold">
                            {path.marketDemand || "High"}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </CardContent>
          </Card>

        </div>

        {/* Right Side: Risk Heatmap & Growth Simulator (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* Company Tiers Readiness */}
          <Card className="border border-border/60 shadow-xs">
            <CardHeader className="pb-3 border-b border-border/40">
              <CardTitle className="text-sm font-bold flex items-center gap-2">
                <Layers className="w-4.5 h-4.5 text-primary" /> Company Tier Suitability
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-4 space-y-3.5" style={{ contentVisibility: "auto" }}>
              <div className="space-y-1.5 text-xs font-semibold">
                <div className="flex justify-between">
                  <span>Startups:</span>
                  <span>{companyReadiness.startup}%</span>
                </div>
                <div className="w-full bg-muted h-1 rounded-full overflow-hidden">
                  <div className="h-full bg-primary rounded-full" style={{ width: `${companyReadiness.startup}%` }} />
                </div>
              </div>

              <div className="space-y-1.5 text-xs font-semibold">
                <div className="flex justify-between">
                  <span>Service Companies:</span>
                  <span>{companyReadiness.service}%</span>
                </div>
                <div className="w-full bg-muted h-1 rounded-full overflow-hidden">
                  <div className="h-full bg-primary rounded-full" style={{ width: `${companyReadiness.service}%` }} />
                </div>
              </div>

              <div className="space-y-1.5 text-xs font-semibold">
                <div className="flex justify-between">
                  <span>Product Companies:</span>
                  <span>{companyReadiness.product}%</span>
                </div>
                <div className="w-full bg-muted h-1 rounded-full overflow-hidden">
                  <div className="h-full bg-primary rounded-full" style={{ width: `${companyReadiness.product}%` }} />
                </div>
              </div>

              <div className="space-y-1.5 text-xs font-semibold">
                <div className="flex justify-between">
                  <span>Tier 1 Product Companies:</span>
                  <span className="text-primary font-bold">{companyReadiness.tier1Product}%</span>
                </div>
                <div className="w-full bg-muted h-1 rounded-full overflow-hidden">
                  <div className="h-full bg-primary rounded-full" style={{ width: `${companyReadiness.tier1Product}%` }} />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Risk Factors List */}
          <Card className="border border-border/60 shadow-xs">
            <CardHeader className="pb-3 border-b border-border/40">
              <CardTitle className="text-sm font-bold flex items-center gap-2">
                <AlertTriangle className="w-4.5 h-4.5 text-primary" /> Critical Placement Risks
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-4 space-y-3.5">
              {riskFactors.map((r: any, idx: number) => (
                <div key={idx} className="p-3 border border-border/60 rounded-lg space-y-1 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-slate-800 dark:text-slate-200">{r.riskName || "General Gap"}</span>
                    <span className={`px-2 py-0.5 rounded text-[9px] font-bold border ${getRiskColor(r.impactLevel)}`}>
                      {r.impactLevel || "Medium"} Risk
                    </span>
                  </div>
                  <p className="text-muted-foreground leading-relaxed text-[11px]">
                    {r.description || "Skill gap requires resolution."}
                  </p>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Interactive Future Growth Simulator */}
          <Card className="border border-border/60 shadow-xs bg-gradient-to-br from-primary/5 via-transparent to-transparent">
            <CardHeader className="pb-3 border-b border-border/40">
              <CardTitle className="text-sm font-bold flex items-center gap-2">
                <Zap className="w-4.5 h-4.5 text-primary" /> Future Growth Simulator
              </CardTitle>
              <CardDescription className="text-xs">
                Toggle milestone tasks below to simulate readiness progression score
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-4 space-y-5">
              
              {/* Score output widget */}
              <div className="flex items-center justify-between gap-4 p-3 bg-muted/40 rounded border border-border/40">
                <div className="space-y-0.5">
                  <span className="text-[9px] font-bold text-muted-foreground uppercase tracking-wider block">Projected Readiness</span>
                  <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                    {currentReadiness}% base readiness
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-2xl font-black font-sans text-primary">
                    {simulatedReadiness}%
                  </span>
                </div>
              </div>

              {/* Tasks checkboxes */}
              <div className="space-y-2.5 text-xs font-semibold" style={{ contentVisibility: "auto" }}>
                {growthSimulation.map((gp: any, idx: number) => {
                  const impactVal = safeNumeric(gp.impact, 5);
                  return (
                    <label key={idx} className="flex items-center gap-2.5 p-2 rounded hover:bg-muted/30 cursor-pointer border border-transparent hover:border-border/30 transition-all">
                      <input
                        type="checkbox"
                        checked={completedSimulatedTasks.includes(gp.taskName)}
                        onChange={() => handleToggleSimulationTask(gp.taskName)}
                        className="rounded border-input text-primary focus:ring-ring focus:ring-1 shrink-0"
                      />
                      <div className="flex-grow flex justify-between gap-2">
                        <span className="text-slate-800 dark:text-slate-200">{gp.taskName}</span>
                        <span className="text-emerald-500 font-bold shrink-0">+{impactVal}%</span>
                      </div>
                    </label>
                  );
                })}
              </div>

            </CardContent>
          </Card>

        </div>

      </div>

      {/* 3. AI SUCCESS BLUEPRINT ACTIONS LIST */}
      <Card className="border border-border/60 shadow-xs">
        <CardHeader className="pb-3 border-b border-border/40">
          <CardTitle className="text-sm font-bold flex items-center gap-2">
            <Sparkles className="w-4.5 h-4.5 text-primary" /> AI Career Success Blueprint
          </CardTitle>
          <CardDescription className="text-xs">
            Ranked priority actions checklist to optimize salary potential and visibility index
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-4 space-y-4 font-semibold text-xs leading-relaxed">
          {successBlueprint.map((act: any, idx: number) => (
            <div key={idx} className="flex gap-4 items-start pb-4 border-b border-border/30 last:border-b-0">
              <div className="w-5.5 h-5.5 rounded-full bg-primary/10 text-primary font-black font-sans flex items-center justify-center shrink-0 text-xs">
                {act.priority || idx + 1}
              </div>
              <div className="space-y-1">
                <p className="text-slate-800 dark:text-slate-200 leading-relaxed font-bold">{act.action}</p>
                <span className="inline-block bg-emerald-500/10 text-emerald-600 px-2 py-0.5 rounded text-[10px] font-bold">
                  Expected Impact: {act.impact || "High"}
                </span>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

    </div>
  );
}
