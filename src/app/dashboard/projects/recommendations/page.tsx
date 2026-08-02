export const dynamic = "force-dynamic";

import React from "react";
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { getProjectRecommendations } from "@/lib/services/projectMentor";
import { getUserResumes } from "@/lib/services/resume";
import ProjectRecommendationsClient from "./ProjectRecommendationsClient";

export default async function RecommendationsPage() {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/login");
  }

  const userId = session.user.id;
  const resumes = await getUserResumes(userId);
  const activeResume = resumes.find((r) => r.status === "ACTIVE");

  let recommendations: any[] = [];
  if (activeResume) {
    recommendations = await getProjectRecommendations(userId, activeResume.id);
  }

  return (
    <ProjectRecommendationsClient
      initialRecommendations={recommendations}
      activeResumeId={activeResume?.id || null}
      activeResumeFileName={activeResume?.fileName || null}
    />
  );
}
