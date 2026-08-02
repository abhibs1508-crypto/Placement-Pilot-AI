export const dynamic = "force-dynamic";

import React from "react";
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { getUserResumes } from "@/lib/services/resume";
import { getCareerRecommendations } from "@/lib/services/careerIntelligence";
import { getUserSessions } from "@/lib/services/interview";
import InterviewClient from "./InterviewClient";

export default async function InterviewPage() {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/login");
  }

  const userId = session.user.id;
  
  // Parallel fetch configuration
  const resumes = await getUserResumes(userId);
  const activeResume = resumes.find((r) => r.status === "ACTIVE");

  let careerRecommendations: any[] = [];
  if (activeResume) {
    careerRecommendations = await getCareerRecommendations(activeResume.id);
  }

  const sessions = await getUserSessions(userId);

  return (
    <InterviewClient
      initialResumes={resumes}
      initialActiveResume={activeResume || null}
      initialCareerDomains={careerRecommendations}
      initialSessions={sessions}
    />
  );
}
