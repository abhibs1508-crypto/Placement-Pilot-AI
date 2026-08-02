"use client";

import React, { useState } from "react";
import {
  Briefcase,
  Building,
  FileText,
  CheckCircle2,
  AlertTriangle,
  Lightbulb,
  History,
  Sparkles,
  Loader2,
  Check,
  X,
  PlusCircle,
  HelpCircle
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { createJobMatchAction } from "@/lib/actions/jobMatch";

// Formatter helper for dates
const formatDate = (dateInput: any) => {
  if (!dateInput) return "";
  const d = new Date(dateInput);
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric"
  });
};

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

interface JobMatchClientProps {
  initialResumes: any[];
  initialMatches: any[];
  initialJobTitle?: string;
}

export default function JobMatchClient({ initialResumes, initialMatches, initialJobTitle = "" }: JobMatchClientProps) {
  // Resumes list & selected resume state
  const activeResume = initialResumes.find((r) => r.status === "ACTIVE") || initialResumes[0];
  const [selectedResumeId, setSelectedResumeId] = useState(activeResume?.id || "");
  
  // Form states
  const [jobTitle, setJobTitle] = useState(initialJobTitle);
  const [companyName, setCompanyName] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  
  // UI states
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeMatch, setActiveMatch] = useState<any | null>(null);
  const [historyMatches, setHistoryMatches] = useState<any[]>(initialMatches);

  // Resume options for the dropdown
  const resumeOptions = initialResumes.map((r) => ({
    value: r.id,
    label: `${r.fileName} (v${r.version})${r.status === "ACTIVE" ? " - Active" : ""}`
  }));

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedResumeId) {
      setError("Please upload a resume first before performing a match analysis.");
      return;
    }
    if (!jobTitle.trim()) {
      setError("Please specify a target Job Title.");
      return;
    }
    if (!jobDescription.trim()) {
      setError("Please paste the target Job Description.");
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const result = await createJobMatchAction(
        selectedResumeId,
        jobTitle,
        companyName || null,
        jobDescription
      );

      if (result.success && result.match) {
        // Prepend new match to history feed
        const newMatchRecord = {
          ...result.match,
          resume: initialResumes.find((r) => r.id === selectedResumeId)
        };
        setHistoryMatches((prev) => [newMatchRecord, ...prev]);
        setActiveMatch(newMatchRecord);
        
        // Reset form inputs (excluding selected resume)
        setJobTitle("");
        setCompanyName("");
        setJobDescription("");
      } else {
        setError(result.error || "Failed to analyze job match. Please try again.");
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Failed to execute match analysis.");
    } finally {
      setIsLoading(false);
    }
  };

  const getScoreColorClass = (score: number) => {
    if (score >= 85) return "text-emerald-600 bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-900/50"; // Excellent
    if (score >= 70) return "text-blue-600 bg-blue-50 dark:bg-blue-950/30 border-blue-200 dark:border-blue-900/50"; // Good
    if (score >= 50) return "text-amber-600 bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-900/50"; // Average
    return "text-rose-600 bg-rose-50 dark:bg-rose-950/30 border-rose-200 dark:border-rose-900/50"; // Weak
  };

  const getScoreBarColor = (score: number) => {
    if (score >= 85) return "bg-emerald-500";
    if (score >= 70) return "bg-blue-500";
    if (score >= 50) return "bg-amber-500";
    return "bg-rose-500";
  };

  const getMatchTierName = (score: number) => {
    if (score >= 85) return "Excellent Match";
    if (score >= 70) return "Good Match";
    if (score >= 50) return "Average Match";
    return "Weak Match";
  };

  return (
    <div className="space-y-8 max-w-6xl mx-auto pb-12">
      {/* 1. Header Section */}
      <div className="flex flex-col gap-1">
        <h1 className="font-heading text-2xl md:text-3xl font-bold tracking-tight">AI Job Match Engine</h1>
        <p className="text-muted-foreground text-sm font-medium">
          Compare your resume qualifications against target job descriptions using live AI analysis
        </p>
      </div>

      {/* Main Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Side: Inputs & History (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* Analyze Input Card */}
          <Card className="border border-border/60 shadow-xs">
            <CardHeader className="pb-4">
              <CardTitle className="text-base font-bold flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-primary" /> Run Job Match Analysis
              </CardTitle>
              <CardDescription className="text-xs">
                Compare experience, projects, skills, and get optimization recommendations
              </CardDescription>
            </CardHeader>
            <CardContent>
              {initialResumes.length === 0 ? (
                <div className="p-4 rounded-lg bg-rose-50 dark:bg-rose-950/20 border border-rose-100 dark:border-rose-900/40 text-center space-y-3">
                  <AlertTriangle className="w-8 h-8 text-rose-500 mx-auto" />
                  <h4 className="text-sm font-bold text-rose-800 dark:text-rose-200">No Resume Uploaded</h4>
                  <p className="text-xs text-rose-600 dark:text-rose-300">
                    You must upload at least one PDF resume version before analyzing job fits.
                  </p>
                  <Button asChild size="sm" variant="outline" className="mt-2 font-bold border-rose-200 text-rose-700 hover:bg-rose-100">
                    <a href="/dashboard/resume">Upload Resume <PlusCircle className="w-4 h-4 ml-1.5" /></a>
                  </Button>
                </div>
              ) : (
                <form onSubmit={handleAnalyze} className="space-y-4">
                  {/* Select Resume Dropdown */}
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

                  {/* Job Title */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                      Target Job Title
                    </label>
                    <Input
                      type="text"
                      placeholder="e.g. Senior Frontend Engineer"
                      value={jobTitle}
                      onChange={(e) => setJobTitle(e.target.value)}
                      required
                    />
                  </div>

                  {/* Company Name */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                      Company Name (Optional)
                    </label>
                    <Input
                      type="text"
                      placeholder="e.g. Google"
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                    />
                  </div>

                  {/* Job Description Textarea */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                      Job Description Text
                    </label>
                    <textarea
                      className="flex min-h-[160px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 transition-all duration-200"
                      placeholder="Paste the target job description requirements, responsibilities, and key stack specifications..."
                      value={jobDescription}
                      onChange={(e) => setJobDescription(e.target.value)}
                      required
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
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" /> Performing Comparison...
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-4 h-4 mr-2" /> Start AI Match Analysis
                      </>
                    )}
                  </Button>
                </form>
              )}
            </CardContent>
          </Card>

          {/* Match History Card */}
          <Card className="border border-border/60 shadow-xs">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-bold flex items-center gap-2">
                <History className="w-4.5 h-4.5 text-muted-foreground" /> Match History Feed
              </CardTitle>
              <CardDescription className="text-[11px]">
                Review or reload your past comparisons
              </CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              {historyMatches.length === 0 ? (
                <div className="p-8 text-center text-xs text-muted-foreground border-t border-border/40">
                  No match history found. Execute a new scan above.
                </div>
              ) : (
                <div className="divide-y divide-border/40 border-t border-border/40 max-h-[320px] overflow-y-auto">
                  {historyMatches.map((m) => {
                    const isSelected = activeMatch?.id === m.id;
                    return (
                      <button
                        key={m.id}
                        onClick={() => {
                          setError(null);
                          setActiveMatch(m);
                        }}
                        className={`w-full text-left p-3.5 hover:bg-muted/30 transition-all duration-200 block space-y-1 ${
                          isSelected ? "bg-primary/5 border-l-4 border-l-primary" : "border-l-4 border-l-transparent"
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate">
                            {m.jobTitle}
                          </h4>
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            m.matchPercentage >= 85
                              ? "bg-emerald-500/10 text-emerald-600"
                              : m.matchPercentage >= 70
                              ? "bg-blue-500/10 text-blue-600"
                              : m.matchPercentage >= 50
                              ? "bg-amber-500/10 text-amber-600"
                              : "bg-rose-500/10 text-rose-600"
                          }`}>
                            {m.matchPercentage}%
                          </span>
                        </div>
                        <div className="flex justify-between items-center text-[10px] text-muted-foreground">
                          <span className="truncate max-w-[140px]">
                            {m.companyName || "Unknown"}
                          </span>
                          <span>{formatDate(m.createdAt)}</span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>

        </div>

        {/* Right Side: Analysis Results Detail (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          
          {activeMatch ? (
            <div className="space-y-6 animate-in fade-in duration-300">
              
              {/* Score Metric Card */}
              <Card className="border border-border/60 shadow-xs relative overflow-hidden">
                <CardHeader className="pb-3 border-b border-border/40">
                  <div className="flex justify-between items-center">
                    <div>
                      <CardTitle className="text-lg font-bold text-slate-800 dark:text-slate-200">
                        {activeMatch.jobTitle}
                      </CardTitle>
                      <CardDescription className="text-xs flex items-center gap-1.5 mt-1 font-medium">
                        <Building className="w-3.5 h-3.5 text-muted-foreground" /> {activeMatch.companyName || "Unknown"}
                        <span className="text-muted-foreground/30">•</span>
                        <FileText className="w-3.5 h-3.5 text-muted-foreground" /> Resume version v{activeMatch.resume?.version || 1}
                      </CardDescription>
                    </div>
                    <button
                      className="p-1 text-muted-foreground hover:text-foreground shrink-0 rounded-md hover:bg-muted"
                      onClick={() => setActiveMatch(null)}
                      title="Clear selection"
                    >
                      <X className="w-4.5 h-4.5" />
                    </button>
                  </div>
                </CardHeader>
                <CardContent className="pt-6 space-y-6">
                  {/* Score overview block */}
                  <div className="flex flex-col md:flex-row items-center gap-6 p-4 rounded-xl border border-solid" style={{ contentVisibility: "auto" }}>
                    <div className={`p-4 rounded-xl border border-solid text-center shrink-0 w-full md:w-36 ${getScoreColorClass(activeMatch.matchPercentage)}`}>
                      <div className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-1">Fit Score</div>
                      <div className="text-4xl font-black font-sans leading-none">{activeMatch.matchPercentage}%</div>
                      <div className="text-[10px] font-bold mt-1.5 uppercase leading-none truncate">{getMatchTierName(activeMatch.matchPercentage)}</div>
                    </div>
                    <div className="space-y-3 w-full">
                      <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200">Qualifications Match Overview</h4>
                      <p className="text-xs text-muted-foreground leading-relaxed">
                        Evaluated candidate experience, projects, skills, and keyword alignments against the requirements for this job role.
                      </p>
                      {/* Custom Horizontal Progress Bar */}
                      <div className="space-y-1">
                        <div className="w-full bg-muted h-2.5 rounded-full overflow-hidden">
                          <div
                            className={`h-full transition-all duration-500 rounded-full ${getScoreBarColor(activeMatch.matchPercentage)}`}
                            style={{ width: `${activeMatch.matchPercentage}%` }}
                          />
                        </div>
                        <div className="flex justify-between text-[10px] font-bold text-muted-foreground">
                          <span>Weak Match (0-49)</span>
                          <span>Good (70-84)</span>
                          <span>Excellent (85-100)</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Skills Overlaps & Gaps Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Matched Skills */}
                    <div className="space-y-2.5">
                      <h4 className="text-xs font-bold text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5 uppercase tracking-wider">
                        <CheckCircle2 className="w-4 h-4 text-emerald-500" /> Matched Stack Skills ({parseJsonArray(activeMatch.matchedSkills).length})
                      </h4>
                      <div className="flex flex-wrap gap-1.5">
                        {parseJsonArray(activeMatch.matchedSkills).length === 0 ? (
                          <span className="text-xs text-muted-foreground italic">No directly matching skills detected.</span>
                        ) : (
                          parseJsonArray(activeMatch.matchedSkills).map((s, idx) => (
                            <span
                              key={idx}
                              className="inline-flex items-center gap-1 text-[11px] font-bold bg-emerald-50 dark:bg-emerald-950/20 text-emerald-700 dark:text-emerald-300 border border-emerald-100 dark:border-emerald-900/40 px-2 py-0.5 rounded-md"
                            >
                              <Check className="w-3 h-3 text-emerald-500" /> {s}
                            </span>
                          ))
                        )}
                      </div>
                    </div>

                    {/* Missing Skills */}
                    <div className="space-y-2.5">
                      <h4 className="text-xs font-bold text-rose-700 dark:text-rose-400 flex items-center gap-1.5 uppercase tracking-wider">
                        <AlertTriangle className="w-4 h-4 text-rose-500" /> Missing Stack Skills ({parseJsonArray(activeMatch.missingSkills).length})
                      </h4>
                      <div className="flex flex-wrap gap-1.5">
                        {parseJsonArray(activeMatch.missingSkills).length === 0 ? (
                          <span className="text-xs text-muted-foreground italic">No missing skills detected. Full coverage!</span>
                        ) : (
                          parseJsonArray(activeMatch.missingSkills).map((s, idx) => (
                            <span
                              key={idx}
                              className="inline-flex items-center gap-1 text-[11px] font-bold bg-rose-50 dark:bg-rose-950/20 text-rose-700 dark:text-rose-300 border border-rose-100 dark:border-rose-900/40 px-2 py-0.5 rounded-md"
                            >
                              <X className="w-3 h-3 text-rose-500" /> {s}
                            </span>
                          ))
                        )}
                      </div>
                    </div>
                  </div>

                  <hr className="border-border/40" />

                  {/* Dynamic Strengths */}
                  <div className="space-y-3">
                    <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider">
                      Match Strengths
                    </h4>
                    <ul className="space-y-2">
                      {parseJsonArray(activeMatch.strengths).map((pt, idx) => (
                        <li key={idx} className="flex items-start gap-2 text-xs text-muted-foreground leading-relaxed">
                          <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                          <span>{pt}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <hr className="border-border/40" />

                  {/* Dynamic Weaknesses */}
                  <div className="space-y-3">
                    <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider">
                      Key Qualifications Gaps
                    </h4>
                    <ul className="space-y-2">
                      {parseJsonArray(activeMatch.weaknesses).map((pt, idx) => (
                        <li key={idx} className="flex items-start gap-2 text-xs text-muted-foreground leading-relaxed">
                          <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                          <span>{pt}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <hr className="border-border/40" />

                  {/* Recommendations */}
                  <div className="space-y-3">
                    <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider">
                      Optimization Roadmap & Actions
                    </h4>
                    <ul className="space-y-2.5">
                      {parseJsonArray(activeMatch.recommendations).map((pt, idx) => (
                        <li key={idx} className="flex items-start gap-2.5 p-2.5 rounded-lg bg-indigo-50/40 dark:bg-indigo-950/10 border border-indigo-100/30 text-xs text-muted-foreground leading-relaxed">
                          <Lightbulb className="w-4 h-4 text-indigo-500 shrink-0 mt-0.5 animate-pulse" />
                          <span>{pt}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                </CardContent>
              </Card>

            </div>
          ) : (
            /* Placeholder state */
            <Card className="border border-dashed border-border/80 shadow-none h-full flex items-center justify-center p-12 min-h-[480px]">
              <div className="text-center max-w-sm space-y-3">
                <div className="p-4 rounded-full bg-primary/10 text-primary w-fit mx-auto animate-pulse">
                  <Briefcase className="w-8 h-8" />
                </div>
                <h3 className="font-heading text-lg font-bold text-slate-800 dark:text-slate-200">
                  Select or Run a Match Analysis
                </h3>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Enter target role requirements and select your resume version on the left to start a real-time AI comparison. Your strengths, weaknesses, missing skills, and detailed recommendations will show up here.
                </p>
              </div>
            </Card>
          )}

        </div>

      </div>
    </div>
  );
}
