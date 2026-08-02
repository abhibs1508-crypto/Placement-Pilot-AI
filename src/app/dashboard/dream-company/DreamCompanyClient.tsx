"use client";

import React, { useState } from "react";
import {
  Sparkles,
  Loader2,
  AlertTriangle,
  Award,
  Share2,
  Linkedin,
  Twitter,
  MessageCircle,
  Users,
  Target,
  Flame,
  CheckCircle2,
  Clock,
  Code,
  Layers,
  ArrowRight
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { simulateDreamCompanyAction } from "@/lib/actions/companyIntelligence";

interface DreamCompanyClientProps {
  initialData: any;
}

export default function DreamCompanyClient({ initialData }: DreamCompanyClientProps) {
  const companyList = [
    "Google", "Microsoft", "Amazon", "Adobe", "Atlassian",
    "Salesforce", "Oracle", "Meta", "Netflix", "Apple",
    "Uber", "Swiggy", "Zomato", "Flipkart", "TCS",
    "Infosys", "Accenture", "Wipro", "Capgemini", "Cognizant"
  ];

  const [selectedCompany, setSelectedCompany] = useState("Google");
  const [simulationResult, setSimulationResult] = useState<any | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const careerTwin = initialData?.careerTwin || [
    { profileName: "Full Stack Engineer", percentage: 65 },
    { profileName: "Cloud Engineer", percentage: 20 },
    { profileName: "AI Engineer", percentage: 15 }
  ];

  const progressionForecast = initialData?.readinessProgressionForecast || [
    { milestone: "Today", readiness: 54 },
    { milestone: "After DSA Track", readiness: 66 },
    { milestone: "After Scalable Project", readiness: 73 },
    { milestone: "After Mock Track", readiness: 81 }
  ];

  const gamification = initialData?.gamification || [
    { badgeName: "7 Day Learning Streak", description: "Active roadmap progress maintained", achieved: true },
    { badgeName: "Roadmap Champion", description: "Completed core technology milestones", achieved: true },
    { badgeName: "Google Ready 50%", description: "Crossed 50% target readiness benchmark", achieved: true }
  ];

  const viralCards = initialData?.viralCards || {
    linkedin: "I just simulated my Google readiness on PlacementPilot AI! 🚀 Currently 54% ready for Google SDE role.",
    twitter: "My Google readiness is 54% on PlacementPilot AI! 🎯 Target timeline: 122 Days.",
    whatsapp: "Hey! Check out my Dream Company readiness simulation for Google on PlacementPilot AI: 54% Ready!"
  };

  const handleSimulate = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      const result = await simulateDreamCompanyAction(selectedCompany);
      if (result.success && result.data) {
        setSimulationResult(result.data.result);
      } else {
        setError(result.error || "Failed to simulate dream company roadmap.");
      }
    } catch (err: any) {
      setError(err.message || "Failed to trigger simulation engine.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleShare = (platform: "linkedin" | "twitter" | "whatsapp") => {
    const text = encodeURIComponent(viralCards[platform]);
    let url = "";
    if (platform === "linkedin") url = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent("https://placementpilot.ai")}&summary=${text}`;
    if (platform === "twitter") url = `https://twitter.com/intent/tweet?text=${text}`;
    if (platform === "whatsapp") url = `https://api.whatsapp.com/send?text=${text}`;
    window.open(url, "_blank");
  };

  return (
    <div className="space-y-8">
      
      {/* Selector & Simulator Card */}
      <Card className="border border-border/60 shadow-xs bg-gradient-to-br from-primary/5 via-transparent to-transparent">
        <CardHeader className="pb-4">
          <CardTitle className="text-base font-bold flex items-center gap-2">
            <Target className="w-5 h-5 text-primary" /> Dream Company Career Simulator
          </CardTitle>
          <CardDescription className="text-xs">
            Select your target dream recruiter to generate a personalized roadmap and gap timeline
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSimulate} className="flex flex-col sm:flex-row gap-4 items-end">
            <div className="space-y-1.5 flex-grow">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                Target Dream Company
              </label>
              <select
                value={selectedCompany}
                onChange={(e) => setSelectedCompany(e.target.value)}
                className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-xs shadow-xs focus-visible:outline-hidden focus-visible:ring-1 focus-visible:ring-ring"
                disabled={isLoading}
              >
                {companyList.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>

            <Button
              type="submit"
              disabled={isLoading}
              className="font-bold shadow-xs shrink-0 py-4.5"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" /> Simulating Roadmap...
                </>
              ) : (
                "Simulate Dream Company Roadmap"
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

      {/* Simulation Result Output */}
      {simulationResult && (
        <Card className="border-2 border-primary/40 shadow-xs animate-in fade-in duration-300">
          <CardHeader className="pb-3 border-b border-border/40 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <CardTitle className="text-lg font-black text-primary font-sans flex items-center gap-2">
                <Sparkles className="w-5 h-5" /> Personalized {simulationResult.companyName} Roadmap
              </CardTitle>
              <CardDescription className="text-xs">
                Role: <strong>{simulationResult.targetRole}</strong> • Estimated Time: <strong>{simulationResult.estimatedDays} Days</strong>
              </CardDescription>
            </div>
            <div className="text-center sm:text-right">
              <span className="text-[9px] uppercase tracking-wider text-muted-foreground block font-bold">Target Readiness</span>
              <span className="text-2xl font-black font-sans text-primary">{simulationResult.currentReadinessScore}%</span>
            </div>
          </CardHeader>
          <CardContent className="pt-6 space-y-6">
            
            {/* Milestones Tree */}
            <div className="space-y-4">
              <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                <Layers className="w-4 h-4 text-primary" /> Personalized Company Milestone Path
              </h4>
              <div className="space-y-3">
                {simulationResult.milestones?.map((m: any, idx: number) => (
                  <div key={idx} className="p-3.5 border border-border/60 rounded-lg space-y-1.5 text-xs bg-muted/20">
                    <div className="flex justify-between items-center font-bold">
                      <span className="text-slate-800 dark:text-slate-200">{m.title}</span>
                      <span className="text-muted-foreground text-[10px]">{m.estimatedDays} Days</span>
                    </div>
                    <p className="text-muted-foreground leading-relaxed text-[11px]">{m.description}</p>
                    <div className="flex flex-wrap gap-1 pt-1">
                      {m.keySkills?.map((s: string, sIdx: number) => (
                        <span key={sIdx} className="bg-primary/10 text-primary text-[9px] font-bold px-2 py-0.5 rounded">
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </CardContent>
        </Card>
      )}

      {/* 2 COLS SPLIT: CAREER TWIN & PROGRESSION FORECAST */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Career Twin Engine */}
        <Card className="border border-border/60 shadow-xs">
          <CardHeader className="pb-3 border-b border-border/40">
            <CardTitle className="text-sm font-bold flex items-center gap-2">
              <Users className="w-4.5 h-4.5 text-primary" /> AI Career Twin Breakdown
            </CardTitle>
            <CardDescription className="text-xs">
              Dynamic profile similarity analysis based on your repository history and skills
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-4 space-y-3.5" style={{ contentVisibility: "auto" }}>
            {careerTwin.map((twin: any, idx: number) => (
              <div key={idx} className="space-y-1 text-xs font-semibold">
                <div className="flex justify-between">
                  <span>{twin.profileName}</span>
                  <span className="text-primary font-bold">{twin.percentage}%</span>
                </div>
                <div className="w-full bg-muted h-1.5 rounded-full overflow-hidden">
                  <div className="h-full bg-primary rounded-full" style={{ width: `${twin.percentage}%` }} />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Readiness Progression Forecast */}
        <Card className="border border-border/60 shadow-xs">
          <CardHeader className="pb-3 border-b border-border/40">
            <CardTitle className="text-sm font-bold flex items-center gap-2">
              <Clock className="w-4.5 h-4.5 text-primary" /> Readiness Progression Forecast
            </CardTitle>
            <CardDescription className="text-xs">
              Projected readiness increases upon completion of upcoming milestones
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-4 space-y-3.5" style={{ contentVisibility: "auto" }}>
            {progressionForecast.map((p: any, idx: number) => (
              <div key={idx} className="flex items-center justify-between p-2.5 rounded bg-muted/20 border border-border/30 text-xs">
                <span className="font-semibold text-slate-800 dark:text-slate-200">{p.milestone}</span>
                <span className="font-black text-sm text-primary">{p.readiness}%</span>
              </div>
            ))}
          </CardContent>
        </Card>

      </div>

      {/* VIRAL SHARE CARDS & GAMIFICATION BADGES */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Viral Progress Card */}
        <Card className="border border-border/60 shadow-xs flex flex-col justify-between">
          <CardHeader className="pb-3 border-b border-border/40">
            <CardTitle className="text-sm font-bold flex items-center gap-2">
              <Share2 className="w-4.5 h-4.5 text-primary" /> Shareable Achievement Card
            </CardTitle>
            <CardDescription className="text-xs">
              Share your dream company progress card directly with your professional network
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-4 space-y-4">
            
            {/* Card preview */}
            <div className="p-4 rounded-xl bg-gradient-to-br from-primary/10 via-background to-secondary/10 border border-primary/20 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-black uppercase tracking-widest text-primary">PlacementPilot AI</span>
                <span className="text-xs font-bold bg-primary text-primary-foreground px-2 py-0.5 rounded-full">
                  {selectedCompany} Ready 54%
                </span>
              </div>
              <p className="text-xs text-slate-800 dark:text-slate-200 font-semibold leading-relaxed pt-1">
                "{viralCards.linkedin}"
              </p>
            </div>

            {/* Share buttons */}
            <div className="flex gap-2">
              <Button size="sm" onClick={() => handleShare("linkedin")} className="flex-1 text-[11px] font-bold bg-[#0A66C2] hover:bg-[#0A66C2]/90 text-white shadow-xs">
                <Linkedin className="w-3.5 h-3.5 mr-1" /> LinkedIn
              </Button>
              <Button size="sm" onClick={() => handleShare("twitter")} className="flex-1 text-[11px] font-bold bg-slate-900 hover:bg-slate-800 text-white dark:bg-slate-100 dark:hover:bg-slate-200 dark:text-slate-900 shadow-xs">
                <Twitter className="w-3.5 h-3.5 mr-1" /> X / Twitter
              </Button>
              <Button size="sm" onClick={() => handleShare("whatsapp")} className="flex-1 text-[11px] font-bold bg-[#25D366] hover:bg-[#25D366]/90 text-white shadow-xs">
                <MessageCircle className="w-3.5 h-3.5 mr-1" /> WhatsApp
              </Button>
            </div>

          </CardContent>
        </Card>

        {/* Gamification Badges */}
        <Card className="border border-border/60 shadow-xs flex flex-col justify-between">
          <CardHeader className="pb-3 border-b border-border/40">
            <CardTitle className="text-sm font-bold flex items-center gap-2">
              <Flame className="w-4.5 h-4.5 text-primary" /> Placement Streaks & Badges
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-4 space-y-3">
            {gamification.map((badge: any, idx: number) => (
              <div key={idx} className="flex items-center gap-3 p-2.5 rounded-lg border border-border/40 bg-muted/20">
                <div className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center shrink-0">
                  <Award className="w-4.5 h-4.5" />
                </div>
                <div className="space-y-0.5 text-xs">
                  <p className="font-bold text-slate-800 dark:text-slate-200">{badge.badgeName}</p>
                  <p className="text-[10px] text-muted-foreground">{badge.description}</p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

      </div>

    </div>
  );
}
