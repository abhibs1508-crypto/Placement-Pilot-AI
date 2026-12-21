export const dynamic = "force-dynamic";

import React from "react";
import { redirect } from "next/navigation";
import { getDashboardData } from "@/lib/services/dashboard";

import { CommandCenterHero } from "@/components/dashboard/CommandCenterHero";
import { AiAgentPanel } from "@/components/dashboard/AiAgentPanel";
import { CareerHealthGrid } from "@/components/dashboard/CareerHealthGrid";
import { RecommendedCareersSection } from "@/components/dashboard/RecommendedCareersSection";
import { DreamCompanyCommand } from "@/components/dashboard/DreamCompanyCommand";
import { RoadmapTreePreview } from "@/components/dashboard/RoadmapTreePreview";
import { PlacementForecastSection } from "@/components/dashboard/PlacementForecastSection";
import { AiInsightsFeed } from "@/components/dashboard/AiInsightsFeed";
import { InterviewPerformanceAnalytics } from "@/components/dashboard/InterviewPerformanceAnalytics";
import { CareerMissionCenter } from "@/components/dashboard/CareerMissionCenter";
import { AchievementsTrophyCase } from "@/components/dashboard/AchievementsTrophyCase";

export default async function DashboardPage() {
  const response = await getDashboardData();

  if (!response.success || !response.data) {
    redirect("/login");
  }

  const metrics = response.data;

  return (
    <div className="space-y-10 max-w-7xl mx-auto pb-16">
      {/* SECTION 1: CAREER COMMAND CENTER HERO */}
      <CommandCenterHero
        userName={metrics.userName}
        targetRole={metrics.targetRole}
        completionPercentage={metrics.completionPercentage}
      />

      {/* SECTION 2: AI AGENT PANEL (CENTERPIECE) */}
      <AiAgentPanel />

      {/* SECTION 3: CAREER HEALTH BENTO GRID */}
      <CareerHealthGrid />

      {/* SECTION 4: AI CAREER RECOMMENDATIONS */}
      <RecommendedCareersSection />

      {/* SECTION 5: DREAM COMPANY COMMAND CENTER */}
      <DreamCompanyCommand />

      {/* SECTION 5: SKILL TREE ROADMAP PREVIEW */}
      <RoadmapTreePreview />

      {/* SECTION 6: PLACEMENT FORECAST & SALARY PROJECTION */}
      <PlacementForecastSection />

      {/* SECTION 7: AI INSIGHTS FEED */}
      <AiInsightsFeed />

      {/* SECTION 8: INTERVIEW PERFORMANCE ANALYTICS */}
      <InterviewPerformanceAnalytics />

      {/* SECTION 9: CAREER MISSION CENTER */}
      <CareerMissionCenter />

      {/* SECTION 10: ACHIEVEMENTS & TROPHY CASE */}
      <AchievementsTrophyCase />
    </div>
  );
}
