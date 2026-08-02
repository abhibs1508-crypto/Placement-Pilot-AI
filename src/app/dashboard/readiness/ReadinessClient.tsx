"use client";

import React, { useState } from "react";
import {
  Sparkles,
  Award,
  AlertTriangle,
  Lightbulb,
  BookOpen,
  Calendar,
  Building,
  TrendingUp,
  Loader2,
  CheckCircle2,
  FileText,
  HelpCircle,
  PlusCircle
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select } from "@/components/ui/select";
import { generateReadinessAction } from "@/lib/actions/readiness";
import { safeNumeric, safeStrokeDashoffset } from "@/lib/utils";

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

interface ReadinessClientProps {
  initialResumes: any[];
  initialActiveResume: any | null;
  initialReport: any | null;
}

export default function ReadinessClient({
  initialResumes,
  initialActiveResume,
  initialReport
}: ReadinessClientProps) {
  const [selectedResumeId, setSelectedResumeId] = useState(
    initialActiveResume?.id || (initialResumes[0]?.id || "")
  );
  
  const [report, setReport] = useState<any | null>(initialReport);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"30" | "60" | "90">("30");

  const resumeOptions = initialResumes.map((r) => ({
    value: r.id,
    label: `${r.fileName} (v${r.version})${r.status === "ACTIVE" ? " - Active" : ""}`
  }));

  const handleEvaluate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedResumeId) {
      setError("Please upload a resume first before evaluating placement readiness.");
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const result = await generateReadinessAction(selectedResumeId);

      if (result.success && result.readinessReport) {
        setReport(result.readinessReport);
      } else {
        setError(result.error || "Failed to analyze placement readiness.");
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Failed to execute readiness analysis.");
    } finally {
      setIsLoading(false);
    }
  };

  // Score styling helpers
  const getScoreColorClass = (score: number) => {
    if (score >= 85) return "text-emerald-600 bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-900/50";
    if (score >= 70) return "text-blue-600 bg-blue-50 dark:bg-blue-950/30 border-blue-200 dark:border-blue-900/50";
    if (score >= 50) return "text-amber-600 bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-900/50";
    return "text-rose-600 bg-rose-50 dark:bg-rose-950/30 border-rose-200 dark:border-rose-900/50";
  };

  const getScoreBgClass = (score: number) => {
    if (score >= 85) return "bg-emerald-500";
    if (score >= 70) return "bg-blue-500";
    if (score >= 50) return "bg-amber-500";
    return "bg-rose-500";
  };

  const getTierText = (score: number) => {
    if (score >= 85) return "Excellent (Directly Hireable)";
    if (score >= 70) return "Good (Placement Ready)";
    if (score >= 50) return "Average (Revision Required)";
    return "Weak (Needs Significant Gaps Bridged)";
  };

  // SVG Radar Chart Coordinates Generator (Technical, Project, Communication, Industry, Overall)
  const generateRadarPoints = (rep: any) => {
    if (!rep) return "";
    
    // Scale scores (0-100) to radius offsets (0 to 80)
    const scores = [
      rep.technicalReadiness || 0,
      rep.projectReadiness || 0,
      rep.communicationReadiness || 0,
      rep.industryReadiness || 0,
      rep.overallReadiness || 0
    ];

    const cx = 100;
    const cy = 100;
    
    const points = scores.map((score, idx) => {
      const radius = (score / 100) * 80;
      const angle = (idx * 2 * Math.PI) / 5 - Math.PI / 2;
      const x = cx + radius * Math.cos(angle);
      const y = cy + radius * Math.sin(angle);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    });

    return points.join(" ");
  };

  return (
    <div className="space-y-8 max-w-6xl mx-auto pb-12">
      {/* 1. Header Title */}
      <div className="flex flex-col gap-1">
        <h1 className="font-heading text-2xl md:text-3xl font-bold tracking-tight flex items-center gap-2">
          <Award className="w-6 h-6 text-primary" /> Placement Readiness Engine
        </h1>
        <p className="text-muted-foreground text-sm font-medium">
          Detailed metrics, radar analytics, target company tier readiness, and custom roadmaps
        </p>
      </div>

      {/* Main Grid: Inputs vs Report View */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Side: Select Resume form (4 cols) */}
        <div className="lg:col-span-4 space-y-6">
          <Card className="border border-border/60 shadow-xs">
            <CardHeader className="pb-4">
              <CardTitle className="text-base font-bold flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-primary" /> Readiness Assessment
              </CardTitle>
              <CardDescription className="text-xs">
                Select your resume version to construct your placement scoring and optimization plan
              </CardDescription>
            </CardHeader>
            <CardContent>
              {initialResumes.length === 0 ? (
                <div className="p-4 rounded-lg bg-rose-50 dark:bg-rose-950/20 border border-rose-100 dark:border-rose-900/40 text-center space-y-3">
                  <AlertTriangle className="w-8 h-8 text-rose-500 mx-auto" />
                  <h4 className="text-sm font-bold text-rose-800 dark:text-rose-200">No Resume Uploaded</h4>
                  <p className="text-xs text-rose-600 dark:text-rose-300">
                    You must upload and analyze at least one PDF resume version before computing readiness metrics.
                  </p>
                  <Button asChild size="sm" variant="outline" className="mt-2 font-bold border-rose-200 text-rose-700 hover:bg-rose-100">
                    <a href="/dashboard/resume">Upload Resume <PlusCircle className="w-4 h-4 ml-1.5" /></a>
                  </Button>
                </div>
              ) : (
                <form onSubmit={handleEvaluate} className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                      Select Resume Version
                    </label>
                    <Select
                      options={resumeOptions}
                      value={selectedResumeId}
                      onChange={(e) => setSelectedResumeId(e.target.value)}
                    />
                  </div>

                  {error && (
                    <div className="p-3 rounded-lg bg-rose-50 dark:bg-rose-950/20 border border-rose-100 dark:border-rose-900/40 text-xs text-rose-600 dark:text-rose-300 flex items-start gap-2">
                      <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>{error}</span>
                    </div>
                  )}

                  <Button
                    type="submit"
                    className="w-full font-bold shadow-xs"
                    disabled={isLoading}
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" /> Evaluating Profile...
                      </>
                    ) : (
                      <>
                        <Award className="w-4 h-4 mr-2" /> Calculate Readiness Score
                      </>
                    )}
                  </Button>
                </form>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right Side: Readiness Dashboard (8 cols) */}
        <div className="lg:col-span-8">
          {report ? (
            <div className="space-y-6 animate-in fade-in duration-300">
              
              {/* Score overview & Radar Chart */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* Gauge Circular dial */}
                <Card className="border border-border/60 shadow-xs flex flex-col justify-between">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-bold flex items-center gap-2">
                      <TrendingUp className="w-4.5 h-4.5 text-primary" /> Placement Score Overview
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="flex flex-col items-center justify-center p-6 space-y-4">
                    {/* SVG Circular Progress Gauge */}
                    <div className="relative w-36 h-36">
                      <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                        <circle
                          cx="50"
                          cy="50"
                          r="40"
                          className="stroke-muted"
                          strokeWidth="8"
                          fill="transparent"
                        />
                        <circle
                          cx="50"
                          cy="50"
                          r="40"
                          className="stroke-primary"
                          strokeWidth="8"
                          fill="transparent"
                          strokeDasharray={2 * Math.PI * 40}
                          strokeDashoffset={safeStrokeDashoffset(report?.overallReadiness, 40, 100, 0)}
                          strokeLinecap="round"
                        />
                      </svg>
                      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                        <span className="text-3xl font-black text-foreground font-sans leading-none">
                          {report.overallReadiness}%
                        </span>
                        <span className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest mt-1">
                          Readiness
                        </span>
                      </div>
                    </div>
                    
                    <div className={`w-full p-2.5 rounded-lg border border-solid text-center ${getScoreColorClass(report.overallReadiness)}`}>
                      <span className="text-[10px] font-bold uppercase block tracking-wider">
                        {getTierText(report.overallReadiness)}
                      </span>
                    </div>
                  </CardContent>
                </Card>

                {/* Radar Chart SVG representation */}
                <Card className="border border-border/60 shadow-xs">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-bold flex items-center gap-2">
                      <Award className="w-4.5 h-4.5 text-primary" /> Readiness Radar Index
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="flex justify-center p-4">
                    <div className="relative w-44 h-44">
                      {/* Base Pentagon Layout grid in SVG */}
                      <svg viewBox="0 0 200 200" className="w-full h-full">
                        {/* Background Polygons for scales (25%, 50%, 75%, 100%) */}
                        {[20, 40, 60, 80].map((r, idx) => {
                          const points = Array.from({ length: 5 }).map((_, i) => {
                            const angle = (i * 2 * Math.PI) / 5 - Math.PI / 2;
                            const x = 100 + r * Math.cos(angle);
                            const y = 100 + r * Math.sin(angle);
                            return `${x.toFixed(1)},${y.toFixed(1)}`;
                          }).join(" ");
                          return (
                            <polygon
                              key={idx}
                              points={points}
                              className="fill-none stroke-muted-foreground/15"
                              strokeWidth="0.8"
                              strokeDasharray="2,2"
                            />
                          );
                        })}

                        {/* Diagonal Axis Lines */}
                        {Array.from({ length: 5 }).map((_, i) => {
                          const angle = (i * 2 * Math.PI) / 5 - Math.PI / 2;
                          const x = 100 + 80 * Math.cos(angle);
                          const y = 100 + 80 * Math.sin(angle);
                          return (
                            <line
                              key={i}
                              x1="100"
                              y1="100"
                              x2={x.toFixed(1)}
                              y2={y.toFixed(1)}
                              className="stroke-muted-foreground/15"
                              strokeWidth="0.8"
                            />
                          );
                        })}

                        {/* Overlapping scores filled Polygon */}
                        <polygon
                          points={generateRadarPoints(report)}
                          className="fill-primary/20 stroke-primary"
                          strokeWidth="2"
                        />

                        {/* Node markers */}
                        {generateRadarPoints(report).split(" ").map((pt, idx) => {
                          const [x, y] = pt.split(",");
                          return (
                            <circle
                              key={idx}
                              cx={x}
                              cy={y}
                              r="3.5"
                              className="fill-background stroke-primary"
                              strokeWidth="1.5"
                            />
                          );
                        })}
                        
                        {/* Custom Labels on Chart */}
                        <text x="100" y="14" textAnchor="middle" className="text-[10px] font-bold fill-muted-foreground font-sans">Tech</text>
                        <text x="190" y="78" textAnchor="end" className="text-[10px] font-bold fill-muted-foreground font-sans">Proj</text>
                        <text x="156" y="185" textAnchor="middle" className="text-[10px] font-bold fill-muted-foreground font-sans">Comm</text>
                        <text x="44" y="185" textAnchor="middle" className="text-[10px] font-bold fill-muted-foreground font-sans">Ind</text>
                        <text x="10" y="78" textAnchor="start" className="text-[10px] font-bold fill-muted-foreground font-sans">Over</text>
                      </svg>
                    </div>
                  </CardContent>
                </Card>

              </div>

              {/* Company Readiness Heatmap Grid */}
              <Card className="border border-border/60 shadow-xs">
                <CardHeader className="pb-3 border-b border-border/40">
                  <CardTitle className="text-sm font-bold flex items-center gap-2">
                    <Building className="w-4.5 h-4.5 text-primary" /> Target Company Tier Readiness Heatmap
                  </CardTitle>
                  <CardDescription className="text-xs">
                    Matching alignment and compatibility scores mapped by recruitment segments
                  </CardDescription>
                </CardHeader>
                <CardContent className="pt-6">
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {/* Tier 1 Product */}
                    <div className="p-4 rounded-xl border border-solid border-border/60 bg-muted/10 space-y-2 text-center" style={{ contentVisibility: "auto" }}>
                      <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest block">Tier 1 Product</label>
                      <div className="text-2xl font-black font-sans text-slate-800 dark:text-slate-200">{report.tier1Readiness}%</div>
                      <div className="w-full bg-muted h-2 rounded-full overflow-hidden">
                        <div className={`h-full rounded-full ${getScoreBgClass(report.tier1Readiness)}`} style={{ width: `${report.tier1Readiness}%` }} />
                      </div>
                    </div>

                    {/* Tier 2 Product */}
                    <div className="p-4 rounded-xl border border-solid border-border/60 bg-muted/10 space-y-2 text-center" style={{ contentVisibility: "auto" }}>
                      <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest block">Tier 2 Product</label>
                      <div className="text-2xl font-black font-sans text-slate-800 dark:text-slate-200">{report.tier2Readiness}%</div>
                      <div className="w-full bg-muted h-2 rounded-full overflow-hidden">
                        <div className={`h-full rounded-full ${getScoreBgClass(report.tier2Readiness)}`} style={{ width: `${report.tier2Readiness}%` }} />
                      </div>
                    </div>

                    {/* Startups */}
                    <div className="p-4 rounded-xl border border-solid border-border/60 bg-muted/10 space-y-2 text-center" style={{ contentVisibility: "auto" }}>
                      <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest block">Startups</label>
                      <div className="text-2xl font-black font-sans text-slate-800 dark:text-slate-200">{report.startupReadiness}%</div>
                      <div className="w-full bg-muted h-2 rounded-full overflow-hidden">
                        <div className={`h-full rounded-full ${getScoreBgClass(report.startupReadiness)}`} style={{ width: `${report.startupReadiness}%` }} />
                      </div>
                    </div>

                    {/* Service Companies */}
                    <div className="p-4 rounded-xl border border-solid border-border/60 bg-muted/10 space-y-2 text-center" style={{ contentVisibility: "auto" }}>
                      <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest block">Service Companies</label>
                      <div className="text-2xl font-black font-sans text-slate-800 dark:text-slate-200">{report.serviceReadiness}%</div>
                      <div className="w-full bg-muted h-2 rounded-full overflow-hidden">
                        <div className={`h-full rounded-full ${getScoreBgClass(report.serviceReadiness)}`} style={{ width: `${report.serviceReadiness}%` }} />
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Missing Skills & Missing Topics Section */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* Missing Skills */}
                <Card className="border border-border/60 shadow-xs">
                  <CardHeader className="pb-3 border-b border-border/40">
                    <CardTitle className="text-sm font-bold flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4 text-rose-500" /> Missing Technical Skills
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="pt-4">
                    <div className="flex flex-wrap gap-1.5">
                      {parseJsonArray(report.missingSkills).length === 0 ? (
                        <span className="text-xs text-muted-foreground italic">No missing skills detected! Profile matches target path requirements.</span>
                      ) : (
                        parseJsonArray(report.missingSkills).map((s, idx) => (
                          <span
                            key={idx}
                            className="inline-flex items-center text-[11px] font-bold bg-rose-50 dark:bg-rose-950/20 text-rose-700 dark:text-rose-300 border border-rose-100 dark:border-rose-900/40 px-2.5 py-0.5 rounded-md"
                          >
                            {s}
                          </span>
                        ))
                      )}
                    </div>
                  </CardContent>
                </Card>

                {/* Missing Concepts */}
                <Card className="border border-border/60 shadow-xs">
                  <CardHeader className="pb-3 border-b border-border/40">
                    <CardTitle className="text-sm font-bold flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4 text-amber-500" /> CS Concepts / Topics to Revise
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="pt-4">
                    <div className="flex flex-wrap gap-1.5">
                      {parseJsonArray(report.missingTopics).length === 0 ? (
                        <span className="text-xs text-muted-foreground italic">No conceptual gaps detected! Fundamentals are solid.</span>
                      ) : (
                        parseJsonArray(report.missingTopics).map((t, idx) => (
                          <span
                            key={idx}
                            className="inline-flex items-center text-[11px] font-bold bg-amber-50 dark:bg-amber-950/20 text-amber-700 dark:text-amber-300 border border-amber-100 dark:border-amber-900/40 px-2.5 py-0.5 rounded-md"
                          >
                            {t}
                          </span>
                        ))
                      )}
                    </div>
                  </CardContent>
                </Card>

              </div>

              {/* Project Gaps & Recommendations */}
              <Card className="border border-border/60 shadow-xs">
                <CardHeader className="pb-3 border-b border-border/40">
                  <CardTitle className="text-sm font-bold flex items-center gap-2">
                    <Lightbulb className="w-4.5 h-4.5 text-indigo-500" /> Project Portfolio Recommendations
                  </CardTitle>
                  <CardDescription className="text-xs">
                    Concrete project ideas to build and integrate to address gaps in your profile
                  </CardDescription>
                </CardHeader>
                <CardContent className="pt-6">
                  <div className="grid grid-cols-1 gap-3.5">
                    {parseJsonArray(report.recommendedProjects).map((proj, idx) => (
                      <div key={idx} className="p-3.5 rounded-lg bg-indigo-50/40 dark:bg-indigo-950/10 border border-indigo-100/30 flex items-start gap-3">
                        <CheckCircle2 className="w-5 h-5 text-indigo-500 shrink-0 mt-0.5" />
                        <div className="space-y-0.5">
                          <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">{proj}</p>
                          <p className="text-[10px] text-muted-foreground">High impact project targeting technical skill alignment</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* 90 Day Plan / Personalized Roadmap (Tabs) */}
              <Card className="border border-border/60 shadow-xs">
                <CardHeader className="pb-3 border-b border-border/40">
                  <CardTitle className="text-sm font-bold flex items-center gap-2">
                    <Calendar className="w-4.5 h-4.5 text-primary" /> Personalized Placement Learning Path
                  </CardTitle>
                  <CardDescription className="text-xs">
                    Targeted study roadmap structured in 30-day preparation segments
                  </CardDescription>
                </CardHeader>
                <CardContent className="pt-6 space-y-6">
                  {/* Tab triggers */}
                  <div className="flex rounded-lg bg-muted p-1 w-fit">
                    <button
                      onClick={() => setActiveTab("30")}
                      className={`text-xs font-bold px-4 py-1.5 rounded-md transition-all duration-200 ${
                        activeTab === "30" ? "bg-background text-foreground shadow-xs" : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      30 Days (Fundamentals)
                    </button>
                    <button
                      onClick={() => setActiveTab("60")}
                      className={`text-xs font-bold px-4 py-1.5 rounded-md transition-all duration-200 ${
                        activeTab === "60" ? "bg-background text-foreground shadow-xs" : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      60 Days (Projects & Scale)
                    </button>
                    <button
                      onClick={() => setActiveTab("90")}
                      className={`text-xs font-bold px-4 py-1.5 rounded-md transition-all duration-200 ${
                        activeTab === "90" ? "bg-background text-foreground shadow-xs" : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      90 Days (Interview Readiness)
                    </button>
                  </div>

                  {/* Tab contents */}
                  <div className="space-y-3.5">
                    {activeTab === "30" && (
                      <div className="space-y-3.5 animate-in fade-in duration-200">
                        {parseJsonArray(report.roadmap30Days).map((item, idx) => (
                          <div key={idx} className="flex items-start gap-3 text-xs text-muted-foreground leading-relaxed">
                            <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/10 text-[10px] font-bold text-primary font-sans mt-0.5">{idx + 1}</span>
                            <span>{item}</span>
                          </div>
                        ))}
                      </div>
                    )}
                    {activeTab === "60" && (
                      <div className="space-y-3.5 animate-in fade-in duration-200">
                        {parseJsonArray(report.roadmap60Days).map((item, idx) => (
                          <div key={idx} className="flex items-start gap-3 text-xs text-muted-foreground leading-relaxed">
                            <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/10 text-[10px] font-bold text-primary font-sans mt-0.5">{idx + 1}</span>
                            <span>{item}</span>
                          </div>
                        ))}
                      </div>
                    )}
                    {activeTab === "90" && (
                      <div className="space-y-3.5 animate-in fade-in duration-200">
                        {parseJsonArray(report.roadmap90Days).map((item, idx) => (
                          <div key={idx} className="flex items-start gap-3 text-xs text-muted-foreground leading-relaxed">
                            <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/10 text-[10px] font-bold text-primary font-sans mt-0.5">{idx + 1}</span>
                            <span>{item}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* AI general Recommendations */}
              <Card className="border border-border/60 shadow-xs">
                <CardHeader className="pb-3 border-b border-border/40">
                  <CardTitle className="text-sm font-bold flex items-center gap-2">
                    <BookOpen className="w-4.5 h-4.5 text-primary" /> Placement Officer Recommendations
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-6">
                  <ul className="space-y-2.5">
                    {parseJsonArray(report.recommendations).map((rec, idx) => (
                      <li key={idx} className="text-xs text-muted-foreground leading-relaxed flex items-start gap-2.5">
                        <CheckCircle2 className="w-4.5 h-4.5 text-emerald-500 shrink-0 mt-0.5" />
                        <span>{rec}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>

            </div>
          ) : (
            /* Placeholder Welcome State */
            <Card className="border border-dashed border-border/80 shadow-none h-full flex items-center justify-center p-12 min-h-[480px]">
              <div className="text-center max-w-sm space-y-3">
                <div className="p-4 rounded-full bg-primary/10 text-primary w-fit mx-auto animate-pulse">
                  <Award className="w-8 h-8" />
                </div>
                <h3 className="font-heading text-lg font-bold text-slate-800 dark:text-slate-200">
                  Evaluate Placement Readiness
                </h3>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Select your resume version on the left to trigger a real-time placement readiness evaluation. The engine will evaluate technical mastery, cs fundamentals, company-tier fits, and build a custom 90-day learning roadmap.
                </p>
              </div>
            </Card>
          )}
        </div>

      </div>
    </div>
  );
}
