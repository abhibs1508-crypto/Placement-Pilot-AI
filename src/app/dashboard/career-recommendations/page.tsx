export const dynamic = "force-dynamic";

import React from "react";
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { CareerRecommendationService } from "@/lib/services/careerRecommendation.service";
import { getUserResumes } from "@/lib/services/resume";
import CareerRecommendationsClient from "./CareerRecommendationsClient";

export default async function CareerRecommendationsPage() {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/login");
  }

  const userId = session.user.id;
  const userName = session.user.name || "Candidate";

  let recommendations =
    await CareerRecommendationService.getRecommendationsByUserId(userId);

  // Auto-generate if user has active resume with completed analysis but no recommendations yet
  if (recommendations.length === 0) {
    const resumes = await getUserResumes(userId);
    const activeResume =
      resumes.find((r) => r.status === "ACTIVE") || resumes[0];

    if (
      activeResume &&
      activeResume.analysis?.analysisStatus === "COMPLETED"
    ) {
      try {
        recommendations =
          await CareerRecommendationService.generateRecommendations(
            userId,
            activeResume.id
          );
      } catch (err) {
        console.error(
          "[CareerRecommendationsPage] Auto-generation failed:",
          err
        );
      }
    }
  }

  const stats =
    CareerRecommendationService.computeOverviewStats(recommendations);

  return (
    <CareerRecommendationsClient
      initialRecommendations={recommendations}
      initialStats={stats}
      userName={userName}
    />
  );
}
