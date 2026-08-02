export const dynamic = "force-dynamic";

import React from "react";
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { getPortfolioReviews } from "@/lib/services/projectMentor";
import ProjectReviewClient from "./ProjectReviewClient";

export default async function ProjectReviewPage() {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/login");
  }

  const reviews = await getPortfolioReviews(session.user.id);

  return <ProjectReviewClient initialReviews={reviews} />;
}
