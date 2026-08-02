"use client";

import React, { useState } from "react";
import {
  Github,
  Loader2,
  AlertTriangle,
  Award,
  Users,
  GitBranch,
  BookOpen,
  ArrowRight,
  ShieldCheck,
  TrendingUp,
  LayoutGrid
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { analyzeGithubAction } from "@/lib/actions/projectMentor";
import { safeNumeric, safeStrokeDashoffset } from "@/lib/utils";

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

interface GithubAuditClientProps {
  initialProfile: any | null;
}

export default function GithubAuditClient({ initialProfile }: GithubAuditClientProps) {
  const [profile, setProfile] = useState<any | null>(initialProfile);
  const [username, setUsername] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleRunAudit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username || username.trim().length === 0) {
      setError("Please specify a GitHub username first.");
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const result = await analyzeGithubAction(username);
      if (result.success && result.profile) {
        setProfile(result.profile);
      } else {
        setError(result.error || "Failed to audit GitHub profile.");
      }
    } catch (err: any) {
      setError(err.message || "Failed to call GitHub analyzer agent.");
    } finally {
      setIsLoading(false);
    }
  };

  const activeAnalysis = profile?.analyses?.[0] || null;
  const techCoverage = activeAnalysis ? parseJsonArray(activeAnalysis.technologyCoverage) : [];

  const getScoreColor = (score: number) => {
    if (score >= 85) return "text-emerald-500";
    if (score >= 70) return "text-blue-500";
    if (score >= 50) return "text-amber-500";
    return "text-rose-500";
  };

  return (
    <div className="space-y-8">
      
      {/* Sync Profile Config */}
      <Card className="border border-border/60 shadow-xs">
        <CardHeader className="pb-4">
          <CardTitle className="text-base font-bold flex items-center gap-2">
            <Github className="w-5 h-5 text-primary" /> Synchronize Developer Footprint
          </CardTitle>
          <CardDescription className="text-xs">
            Connect a GitHub profile to audit public repositories standard and tech coverage
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleRunAudit} className="flex flex-col sm:flex-row gap-4 items-end">
            <div className="space-y-1.5 flex-grow">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                GitHub Username
              </label>
              <input
                type="text"
                placeholder="e.g. torvalds"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-xs shadow-xs placeholder:text-muted-foreground focus-visible:outline-hidden focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
                disabled={isLoading}
              />
            </div>

            <Button
              type="submit"
              disabled={isLoading}
              size="sm"
              className="font-bold shadow-xs shrink-0 py-4.5"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" /> Auditing...
                </>
              ) : (
                "Run Profile Audit"
              )}
            </Button>
          </form>

          {error && (
            <div className="p-3 rounded-lg bg-rose-50 dark:bg-rose-950/20 border border-rose-100 dark:border-rose-900/40 text-xs text-rose-600 dark:text-rose-300 flex items-start gap-2 mt-4">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Audit Output Layout */}
      {profile && activeAnalysis && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-in fade-in duration-300">
          
          {/* Left panel: Profile Overview & Health Score (5 cols) */}
          <div className="lg:col-span-5 space-y-6">
            <Card className="border border-border/60 shadow-xs h-full flex flex-col justify-between">
              <CardHeader className="pb-3 border-b border-border/40">
                <CardTitle className="text-sm font-bold flex items-center gap-2">
                  <Github className="w-4.5 h-4.5 text-primary" /> Profile: @{profile.username}
                </CardTitle>
                <p className="text-[11px] text-muted-foreground italic leading-relaxed mt-1">
                  "{profile.bio || "Active developer footprint"}"
                </p>
              </CardHeader>
              <CardContent className="p-6 flex flex-col items-center justify-center space-y-6">
                
                {/* Health Score circular gauge */}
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
                      strokeDashoffset={safeStrokeDashoffset(activeAnalysis?.portfolioScore, 40, 100, 0)}
                      strokeLinecap="round"
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                    <span className="text-3xl font-black text-foreground font-sans leading-none">
                      {activeAnalysis.portfolioScore}%
                    </span>
                    <span className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest mt-1">
                      Health
                    </span>
                  </div>
                </div>

                {/* Followers & Repos counts */}
                <div className="flex gap-8 text-center text-xs font-semibold text-slate-700 dark:text-slate-300">
                  <div className="space-y-0.5">
                    <span className="text-muted-foreground text-[10px] block flex items-center gap-1">
                      <GitBranch className="w-3.5 h-3.5 text-primary" /> Repositories
                    </span>
                    <span className="font-black text-sm text-slate-800 dark:text-slate-200">{profile.publicRepos}</span>
                  </div>
                  <div className="space-y-0.5">
                    <span className="text-muted-foreground text-[10px] block flex items-center gap-1">
                      <Users className="w-3.5 h-3.5 text-primary" /> Followers
                    </span>
                    <span className="font-black text-sm text-slate-800 dark:text-slate-200">{profile.followers}</span>
                  </div>
                </div>

              </CardContent>
            </Card>
          </div>

          {/* Right panel: Tech coverage & Audit Report details (7 cols) */}
          <div className="lg:col-span-7 space-y-6">
            <Card className="border border-border/60 shadow-xs">
              <CardHeader className="pb-3 border-b border-border/40">
                <CardTitle className="text-sm font-bold flex items-center gap-2">
                  <Award className="w-4.5 h-4.5 text-primary" /> Diagnostic Audit Report
                </CardTitle>
              </CardHeader>
              <CardContent className="p-4 space-y-5 text-xs">
                
                {/* Tech Coverage */}
                <div className="space-y-1.5" style={{ contentVisibility: "auto" }}>
                  <strong className="text-slate-800 dark:text-slate-200">Technology Coverage:</strong>
                  <div className="flex flex-wrap gap-1">
                    {techCoverage.map((t, idx) => (
                      <span key={idx} className="bg-primary/10 text-primary px-2 py-0.5 rounded text-[10px] font-bold border border-primary/20">
                        {t}
                      </span>
                    ))}
                  </div>
                </div>

                {/* README Quality */}
                <div className="p-3 rounded bg-muted/30 border border-border/40 space-y-1">
                  <strong className="text-slate-800 dark:text-slate-200 block">README Quality Note:</strong>
                  <p className="text-muted-foreground italic font-medium leading-relaxed">
                    {activeAnalysis.readmeQuality}
                  </p>
                </div>

                {/* Strengths / Weaknesses / Actions */}
                <div className="space-y-4 pt-3 border-t border-border/30">
                  <div className="space-y-1">
                    <strong className="text-slate-800 dark:text-slate-200">GitHub Strengths:</strong>
                    <ul className="list-disc pl-4 space-y-0.5 text-muted-foreground leading-relaxed">
                      {parseJsonArray(activeAnalysis.strengths).map((s, idx) => <li key={idx}>{s}</li>)}
                    </ul>
                  </div>

                  <div className="space-y-1">
                    <strong className="text-slate-800 dark:text-slate-200">GitHub Gaps / Weaknesses:</strong>
                    <ul className="list-disc pl-4 space-y-0.5 text-muted-foreground leading-relaxed">
                      {parseJsonArray(activeAnalysis.weaknesses).map((w, idx) => <li key={idx}>{w}</li>)}
                    </ul>
                  </div>

                  <div className="space-y-1">
                    <strong className="text-slate-800 dark:text-slate-200">Actionable optimization suggestions:</strong>
                    <ul className="list-disc pl-4 space-y-0.5 text-muted-foreground leading-relaxed">
                      {parseJsonArray(activeAnalysis.recommendations).map((r, idx) => <li key={idx}>{r}</li>)}
                    </ul>
                  </div>
                </div>

              </CardContent>
            </Card>
          </div>

        </div>
      )}

    </div>
  );
}
