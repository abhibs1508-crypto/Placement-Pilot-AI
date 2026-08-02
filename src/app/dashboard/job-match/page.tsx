export const dynamic = "force-dynamic";

import React from "react";
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { getUserResumes } from "@/lib/services/resume";
import { getUserJobMatches } from "@/lib/services/jobMatch";
import JobMatchClient from "./JobMatchClient";

interface PageProps {
  searchParams: Promise<{ title?: string }>;
}

export default async function JobMatchPage({ searchParams }: PageProps) {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/login");
  }

  const userId = session.user.id;
  const params = await searchParams;
  const initialJobTitle = params.title || "";
  
  // Fetch user resumes and job match records in parallel
  const [resumes, matches] = await Promise.all([
    getUserResumes(userId),
    getUserJobMatches(userId)
  ]);

  return (
    <JobMatchClient 
      initialResumes={resumes} 
      initialMatches={matches} 
      initialJobTitle={initialJobTitle}
    />
  );
}
