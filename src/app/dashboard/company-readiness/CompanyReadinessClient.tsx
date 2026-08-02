"use client";

import React, { useState } from "react";
import {
  CheckCircle2,
  Building2,
  AlertTriangle,
  Code,
  FolderCode,
  Sparkles,
  Layers
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

interface CompanyReadinessClientProps {
  initialData: any;
}

export default function CompanyReadinessClient({ initialData }: CompanyReadinessClientProps) {
  const companyReadiness = initialData?.companyReadiness || [];
  const gapAnalysis = initialData?.companyGapAnalysis || [];
  const projectRecommendations = initialData?.companyProjectRecommendations || [];

  const [selectedCompany, setSelectedCompany] = useState<string>(
    companyReadiness[0]?.companyName || "Google"
  );

  const activeReadiness = companyReadiness.find((c: any) => c.companyName === selectedCompany) || companyReadiness[0];
  const activeGap = gapAnalysis.find((g: any) => g.companyName === selectedCompany) || gapAnalysis[0];
  const activeProjects = projectRecommendations.find((p: any) => p.companyName === selectedCompany) || projectRecommendations[0];

  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-emerald-500 bg-emerald-500";
    if (score >= 60) return "text-amber-500 bg-amber-500";
    return "text-rose-500 bg-rose-500";
  };

  return (
    <div className="space-y-6">
      
      {/* Company Readiness Gauges Grid */}
      <Card className="border border-border/60 shadow-xs">
        <CardHeader className="pb-3 border-b border-border/40">
          <CardTitle className="text-sm font-bold flex items-center gap-2">
            <CheckCircle2 className="w-4.5 h-4.5 text-primary" /> Target Company Readiness Benchmarks
          </CardTitle>
          <CardDescription className="text-xs">
            Calculated against candidate skills, project portfolios, and mock interview performance
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-4">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3" style={{ contentVisibility: "auto" }}>
            {companyReadiness.map((c: any, idx: number) => (
              <button
                key={idx}
                onClick={() => setSelectedCompany(c.companyName)}
                className={`p-3 rounded-lg border text-left transition-all ${
                  selectedCompany === c.companyName
                    ? "border-primary bg-primary/5 font-bold shadow-xs"
                    : "border-border/60 hover:bg-muted/40"
                }`}
              >
                <div className="flex justify-between items-center text-xs">
                  <span className="truncate">{c.companyName}</span>
                  <span className="text-[9px] text-muted-foreground uppercase">{c.tier}</span>
                </div>
                <div className="text-xl font-black font-sans my-1 text-primary">
                  {c.readinessScore}%
                </div>
                <div className="w-full bg-muted h-1 rounded-full overflow-hidden">
                  <div className="h-full bg-primary rounded-full" style={{ width: `${c.readinessScore}%` }} />
                </div>
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Detail Split: Gap Analyzer vs Recommended Projects */}
      {activeReadiness && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* Left: Gap Analyzer (7 cols) */}
          <div className="lg:col-span-7 space-y-6">
            <Card className="border border-border/60 shadow-xs">
              <CardHeader className="pb-3 border-b border-border/40">
                <CardTitle className="text-sm font-bold flex items-center gap-2">
                  <AlertTriangle className="w-4.5 h-4.5 text-primary" /> Gap Analyzer: {selectedCompany}
                </CardTitle>
                <CardDescription className="text-xs">
                  Readiness Score: <strong>{activeReadiness.readinessScore}%</strong> • Target Role: <strong>{activeReadiness.targetRole}</strong>
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-4 space-y-4 text-xs">
                
                {/* Required Skills */}
                <div className="space-y-1">
                  <span className="text-[9px] font-bold uppercase tracking-wider text-muted-foreground block">
                    Required Skills for {selectedCompany}
                  </span>
                  <div className="flex flex-wrap gap-1">
                    {activeReadiness.requiredSkills?.map((s: string, sIdx: number) => (
                      <span key={sIdx} className="bg-primary/10 text-primary px-2 py-0.5 rounded text-[10px] font-bold border border-primary/20">
                        {s}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Missing Skills */}
                <div className="space-y-1">
                  <span className="text-[9px] font-bold uppercase tracking-wider text-rose-500 block">
                    Missing Skills
                  </span>
                  <div className="flex flex-wrap gap-1">
                    {activeReadiness.missingSkills?.map((m: string, mIdx: number) => (
                      <span key={mIdx} className="bg-rose-500/10 text-rose-600 px-2 py-0.5 rounded text-[10px] font-bold border border-rose-200 dark:border-rose-900/40">
                        {m}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Missing Projects & Prep */}
                {activeGap && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-border/30">
                    <div className="space-y-1">
                      <strong className="text-slate-800 dark:text-slate-200">Missing Projects:</strong>
                      <ul className="list-disc pl-4 space-y-0.5 text-muted-foreground leading-relaxed">
                        {activeGap.missingProjects?.map((p: string, pIdx: number) => <li key={pIdx}>{p}</li>)}
                      </ul>
                    </div>
                    <div className="space-y-1">
                      <strong className="text-slate-800 dark:text-slate-200">Missing Prep Topics:</strong>
                      <ul className="list-disc pl-4 space-y-0.5 text-muted-foreground leading-relaxed">
                        {activeGap.missingPrep?.map((pr: string, prIdx: number) => <li key={prIdx}>{pr}</li>)}
                      </ul>
                    </div>
                  </div>
                )}

              </CardContent>
            </Card>
          </div>

          {/* Right: Target Projects (5 cols) */}
          <div className="lg:col-span-5 space-y-6">
            <Card className="border border-border/60 shadow-xs h-full flex flex-col justify-between">
              <CardHeader className="pb-3 border-b border-border/40">
                <CardTitle className="text-sm font-bold flex items-center gap-2">
                  <FolderCode className="w-4.5 h-4.5 text-primary" /> Recommended Projects for {selectedCompany}
                </CardTitle>
                <CardDescription className="text-xs">
                  Building these portfolio projects maximizes your selection chances
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-4 space-y-3.5">
                {activeProjects?.projects?.map((proj: string, idx: number) => (
                  <div key={idx} className="p-3 border border-border/60 rounded-lg space-y-1 text-xs">
                    <div className="flex items-center gap-2 font-bold text-slate-800 dark:text-slate-200">
                      <Sparkles className="w-3.5 h-3.5 text-primary shrink-0" /> {proj}
                    </div>
                    <p className="text-[10px] text-muted-foreground italic">
                      High recruiter appeal project for {selectedCompany} technical hiring.
                    </p>
                  </div>
                )) || (
                  <div className="p-3 border border-border/60 rounded-lg text-xs text-muted-foreground">
                    Distributed Scalable Platform
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

        </div>
      )}

    </div>
  );
}
