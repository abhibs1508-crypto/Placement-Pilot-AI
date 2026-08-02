export const dynamic = "force-dynamic";

import React from "react";
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { getUserResumes } from "@/lib/services/resume";
import { getCareerRecommendations } from "@/lib/services/careerIntelligence";
import { getUserRoadmaps } from "@/lib/services/roadmap";
import RoadmapDashboardClient from "./RoadmapDashboardClient";

export default async function RoadmapPage() {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/login");
  }

  const userId = session.user.id;
  
  // Parallel fetch configuration
  const resumes = await getUserResumes(userId);
  const activeResume = resumes.find((r) => r.status === "ACTIVE");

  let careerDomains: any[] = [];
  if (activeResume) {
    careerDomains = await getCareerRecommendations(activeResume.id);
  }

  const roadmaps = await getUserRoadmaps(userId);

  return (
    <RoadmapDashboardClient
      initialResumes={resumes}
      initialActiveResume={activeResume || null}
      initialCareerDomains={careerDomains}
      initialRoadmaps={roadmaps}
    />
  );
}
