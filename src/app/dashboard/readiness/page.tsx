export const dynamic = "force-dynamic";

import React from "react";
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { getUserResumes } from "@/lib/services/resume";
import { getUserPlacementReadiness } from "@/lib/services/readiness";
import ReadinessClient from "./ReadinessClient";

export default async function ReadinessPage() {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/login");
  }

  const userId = session.user.id;
  
  // Fetch user resumes in parallel
  const resumes = await getUserResumes(userId);
  const activeResume = resumes.find((r) => r.status === "ACTIVE");

  let initialReport = null;
  if (activeResume && activeResume.analysis?.analysisStatus === "COMPLETED") {
    initialReport = await getUserPlacementReadiness(userId, activeResume.id);
  }

  return (
    <ReadinessClient
      initialResumes={resumes}
      initialActiveResume={activeResume || null}
      initialReport={initialReport}
    />
  );
}
