export const dynamic = "force-dynamic";

import React from "react";
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { getGithubProfileWithAnalyses } from "@/lib/services/projectMentor";
import GithubAuditClient from "./GithubAuditClient";

export default async function GithubPage() {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/login");
  }

  const profile = await getGithubProfileWithAnalyses(session.user.id);

  return <GithubAuditClient initialProfile={profile} />;
}
