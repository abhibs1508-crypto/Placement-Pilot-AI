export const dynamic = "force-dynamic";

import React from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  User,
  GraduationCap,
  Award,
  Clock,
  ArrowRight,
  TrendingUp,
  FileText,
  Map,
  MessageSquare,
  Briefcase,
  ExternalLink,
  ChevronRight,
  BookOpen,
  Sparkles,
  HelpCircle,
  Activity,
  Plus,
} from "lucide-react";
import { getDashboardData } from "@/lib/services/dashboard";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default async function DashboardPage() {
  const response = await getDashboardData();

  if (!response.success || !response.data) {
    redirect("/login");
  }

  const metrics = response.data;

  // Formatting date for Welcome Banner
  const todayFormatted = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const getActivityIcon = (type: string) => {
    switch (type) {
      case "PROFILE_CREATED":
        return <User className="w-4 h-4 text-primary" />;
      case "PROFILE_UPDATED":
        return <User className="w-4 h-4 text-secondary" />;
      case "SKILL_ADDED":
        return <Award className="w-4 h-4 text-success" />;
      case "SKILL_DELETED":
        return <Award className="w-4 h-4 text-danger" />;
      case "RESUME_UPLOADED":
        return <FileText className="w-4 h-4 text-info" />;
      case "ROADMAP_GENERATED":
        return <Map className="w-4 h-4 text-warning" />;
      case "INTERVIEW_COMPLETED":
        return <MessageSquare className="w-4 h-4 text-success" />;
      default:
        return <Activity className="w-4 h-4 text-muted-foreground" />;
    }
  };

  const getFriendlyActivityTime = (date: Date) => {
    const seconds = Math.floor((Date.now() - new Date(date).getTime()) / 1000);
    if (seconds < 60) return "just now";
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    return `${days}d ago`;
  };

  return (
    <div className="space-y-8 max-w-6xl mx-auto pb-12">
      {/* 1. Welcome Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-primary/10 via-secondary/10 to-transparent p-6 md:p-8 border border-border/50 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 transition-all duration-300 hover:border-primary/20">
        <div className="space-y-1.5">
          <p className="text-xs font-bold text-primary uppercase tracking-wider">{todayFormatted}</p>
          <h1 className="font-heading text-2xl md:text-3xl font-bold tracking-tight">
            Hello {metrics.userName} 👋
          </h1>
          <p className="text-muted-foreground text-sm md:text-base font-medium max-w-xl leading-relaxed">
            Welcome back to PlacementPilot AI. Keep updating your academic details and skillsets to maximize interview matching.
          </p>
        </div>
        <div className="bg-card/40 backdrop-blur-sm border border-border/50 px-4 py-3 rounded-xl shadow-sm space-y-0.5 self-stretch md:self-auto flex flex-col justify-center shrink-0">
          <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Target Career Role</label>
          <span className="text-xs font-bold text-primary flex items-center gap-1.5">
            <Briefcase className="w-4 h-4 text-primary shrink-0" />
            {metrics.targetRole}
          </span>
        </div>
      </div>

      {/* 2. Stats Grid (6 Cards) */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {/* Card 1: Profile Completion */}
        <Card className="hover:-translate-y-0.5 transition-all duration-200 shadow-sm hover:shadow-md">
          <CardHeader className="p-4 pb-2">
            <CardTitle className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Completion</CardTitle>
          </CardHeader>
          <CardContent className="p-4 pt-0 space-y-1">
            <div className="text-xl font-black text-primary font-sans">{metrics.completionPercentage}%</div>
            <p className="text-[10px] text-muted-foreground">Profile strength</p>
          </CardContent>
        </Card>

        {/* Card 2: Skills Count */}
        <Card className="hover:-translate-y-0.5 transition-all duration-200 shadow-sm hover:shadow-md">
          <CardHeader className="p-4 pb-2">
            <CardTitle className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Skills Count</CardTitle>
          </CardHeader>
          <CardContent className="p-4 pt-0 space-y-1">
            <div className="text-xl font-black text-foreground font-sans">{metrics.skillsCount}</div>
            <p className="text-[10px] text-muted-foreground">Active inventory</p>
          </CardContent>
        </Card>

        {/* Card 3: Resume Score (Placeholder: 0) */}
        <Card className="hover:-translate-y-0.5 transition-all duration-200 shadow-sm hover:shadow-md opacity-85">
          <CardHeader className="p-4 pb-2">
            <CardTitle className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Resume Score</CardTitle>
          </CardHeader>
          <CardContent className="p-4 pt-0 space-y-1">
            <div className="text-xl font-black text-slate-400 font-sans">0</div>
            <p className="text-[10px] text-muted-foreground">Unscanned</p>
          </CardContent>
        </Card>

        {/* Card 4: Placement Readiness (Placeholder: 0) */}
        <Card className="hover:-translate-y-0.5 transition-all duration-200 shadow-sm hover:shadow-md opacity-85">
          <CardHeader className="p-4 pb-2">
            <CardTitle className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Readiness Index</CardTitle>
          </CardHeader>
          <CardContent className="p-4 pt-0 space-y-1">
            <div className="text-xl font-black text-slate-400 font-sans">0</div>
            <p className="text-[10px] text-muted-foreground">Pending Phase 2</p>
          </CardContent>
        </Card>

        {/* Card 5: Roadmap Progress (Placeholder: 0%) */}
        <Card className="hover:-translate-y-0.5 transition-all duration-200 shadow-sm hover:shadow-md opacity-85">
          <CardHeader className="p-4 pb-2">
            <CardTitle className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Roadmap Prog</CardTitle>
          </CardHeader>
          <CardContent className="p-4 pt-0 space-y-1">
            <div className="text-xl font-black text-slate-400 font-sans">0%</div>
            <p className="text-[10px] text-muted-foreground">No active path</p>
          </CardContent>
        </Card>

        {/* Card 6: Interview Score (Placeholder: 0) */}
        <Card className="hover:-translate-y-0.5 transition-all duration-200 shadow-sm hover:shadow-md opacity-85">
          <CardHeader className="p-4 pb-2">
            <CardTitle className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Mock Score</CardTitle>
          </CardHeader>
          <CardContent className="p-4 pt-0 space-y-1">
            <div className="text-xl font-black text-slate-400 font-sans">0</div>
            <p className="text-[10px] text-muted-foreground">No mock reviews</p>
          </CardContent>
        </Card>
      </div>

      {/* Main Details Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Columns (Span 2): Profile Completion & Recent Activity */}
        <div className="lg:col-span-2 space-y-8">
          {/* Welcome Dashboard Profile Completion Card */}
          <Card className="shadow-sm border-l-4 border-l-primary">
            <CardHeader className="pb-3 border-b border-border/40">
              <div className="flex justify-between items-center">
                <div>
                  <CardTitle className="text-lg">Profile Completeness</CardTitle>
                  <CardDescription>Target 100% to qualify for optimal job matching recommendations</CardDescription>
                </div>
                <span className="text-3xl font-black text-primary font-sans">{metrics.completionPercentage}%</span>
              </div>
            </CardHeader>
            <CardContent className="pt-6 space-y-6">
              {/* Progress Slider */}
              <div className="w-full bg-muted h-3 rounded-full overflow-hidden">
                <div
                  className="bg-primary h-full transition-all duration-500 ease-out"
                  style={{ width: `${metrics.completionPercentage}%` }}
                />
              </div>

              {/* Dynamic Pending checklist */}
              {metrics.missingFields.length > 0 ? (
                <div className="space-y-3.5">
                  <h4 className="text-xs font-bold text-foreground uppercase tracking-wider">Suggested Pending Tasks</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {metrics.missingFields.slice(0, 4).map((field, idx) => (
                      <div key={idx} className="flex items-center gap-2.5 p-3 rounded-lg border border-dashed border-border bg-muted/10">
                        <HelpCircle className="w-4 h-4 text-warning shrink-0" />
                        <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">{field}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-2 p-3 bg-success/10 border border-success/30 text-success rounded-lg text-xs font-semibold">
                  <Sparkles className="w-4 h-4" />
                  <span>Excellent! Your profile details are fully setup.</span>
                </div>
              )}
            </CardContent>
            <CardFooter className="border-t border-border/40 bg-muted/10 px-6 py-3 flex justify-end">
              <Button size="sm" variant="ghost" className="text-xs font-semibold text-primary" asChild>
                <Link href="/dashboard/profile/edit" className="flex items-center gap-1">
                  Complete Profile Details <ChevronRight className="w-4 h-4" />
                </Link>
              </Button>
            </CardFooter>
          </Card>

          {/* 5. Recent Activity */}
          <Card className="shadow-sm">
            <CardHeader className="pb-3 border-b border-border/40">
              <CardTitle className="text-lg">Recent Operations Log</CardTitle>
              <CardDescription>History details from the Profile and Skill modules</CardDescription>
            </CardHeader>
            <CardContent className="pt-6">
              {metrics.recentActivities.length > 0 ? (
                <div className="space-y-6">
                  {metrics.recentActivities.map((act) => (
                    <div key={act.id} className="flex items-start gap-4 text-sm">
                      <div className="p-2 rounded-full border border-border bg-card shadow-sm shrink-0">
                        {getActivityIcon(act.type)}
                      </div>
                      <div className="flex-1 space-y-1.5">
                        <div className="flex items-center justify-between">
                          <p className="font-semibold text-slate-800 dark:text-slate-200 leading-snug">{act.detail}</p>
                          <span className="text-xs text-muted-foreground flex items-center gap-1 font-medium shrink-0 ml-4">
                            <Clock className="w-3.5 h-3.5" />
                            {getFriendlyActivityTime(act.createdAt)}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-bold px-2 py-0.5 bg-muted text-muted-foreground uppercase rounded-full">
                            {act.type.split("_").join(" ")}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-10 space-y-2 border border-dashed border-border/70 rounded-xl bg-muted/10">
                  <Activity className="w-10 h-10 text-muted-foreground/35 mx-auto animate-pulse" />
                  <h4 className="text-sm font-bold text-muted-foreground">No Recent Activity</h4>
                  <p className="text-xs text-muted-foreground/80 max-w-xs mx-auto">
                    Setup your profile details or add skill nodes to begin logging system timeline events.
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right Column: Quick Actions & Placeholders */}
        <div className="space-y-8">
          {/* 4. Quick Actions */}
          <Card className="shadow-sm">
            <CardHeader className="pb-3 border-b border-border/40">
              <CardTitle className="text-lg">Quick Actions</CardTitle>
              <CardDescription>Navigate to prepare modules</CardDescription>
            </CardHeader>
            <CardContent className="pt-6 grid grid-cols-1 gap-2.5">
              <Button variant="outline" size="sm" className="w-full justify-between hover:bg-primary/5 hover:text-primary font-semibold" asChild>
                <Link href="/dashboard/profile/edit">
                  Complete Profile <ArrowRight className="w-4 h-4" />
                </Link>
              </Button>
              <Button variant="outline" size="sm" className="w-full justify-between hover:bg-primary/5 hover:text-primary font-semibold" asChild>
                <Link href="/dashboard/profile/edit?tab=skills">
                  View Skills Inventory <ArrowRight className="w-4 h-4" />
                </Link>
              </Button>
              <Button variant="outline" size="sm" className="w-full justify-between hover:bg-primary/5 hover:text-primary font-semibold" asChild>
                <Link href="/dashboard/resume">
                  Upload Resume Draft <ArrowRight className="w-4 h-4" />
                </Link>
              </Button>
              <Button variant="outline" size="sm" className="w-full justify-between hover:bg-primary/5 hover:text-primary font-semibold" asChild>
                <Link href="/dashboard/roadmap">
                  Generate SDE Roadmap <ArrowRight className="w-4 h-4" />
                </Link>
              </Button>
              <Button variant="outline" size="sm" className="w-full justify-between hover:bg-primary/5 hover:text-primary font-semibold" asChild>
                <Link href="/dashboard/interview">
                  Start Practice Interview <ArrowRight className="w-4 h-4" />
                </Link>
              </Button>
              <Button variant="outline" size="sm" className="w-full justify-between hover:bg-primary/5 hover:text-primary font-semibold" asChild>
                <Link href="/dashboard/jobs">
                  View Job Matches <ArrowRight className="w-4 h-4" />
                </Link>
              </Button>
            </CardContent>
          </Card>

          {/* 6. Placement Readiness Placeholder Card */}
          <Card className="shadow-sm relative overflow-hidden bg-gradient-to-br from-secondary/5 to-transparent border-secondary/20">
            <CardHeader className="pb-2">
              <div className="flex justify-between items-center">
                <CardTitle className="text-lg">Readiness index</CardTitle>
                <span className="text-[9px] font-extrabold uppercase px-2 py-0.5 bg-secondary/15 text-secondary rounded-full border border-secondary/20">
                  Coming Soon
                </span>
              </div>
            </CardHeader>
            <CardContent className="space-y-2">
              <p className="text-xs text-muted-foreground leading-relaxed">
                Placement Readiness Engine will be available in Phase 2 AI Features. It compiles scores across mocks, resume scans, and matching algorithms to score your hiring probability.
              </p>
            </CardContent>
          </Card>

          {/* 7. Learning Recommendations Placeholder Card */}
          <Card className="shadow-sm bg-gradient-to-br from-muted/50 to-transparent border-border/60">
            <CardHeader className="pb-2 flex flex-row items-center gap-2">
              <BookOpen className="w-5 h-5 text-primary shrink-0" />
              <CardTitle className="text-lg">AI Recommendations</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Complete your profile details and skills inventory to receive custom AI-curated tutorials, coding practice setups, and design guides matched to your target role.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
