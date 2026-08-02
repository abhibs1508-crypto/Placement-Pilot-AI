export const dynamic = "force-dynamic";

import React from "react";
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { getRoadmapDetails } from "@/lib/services/roadmap";
import RoadmapDetailClient from "./RoadmapDetailClient";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function RoadmapDetailPage({ params }: PageProps) {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/login");
  }

  const { id } = await params;
  const roadmap = await getRoadmapDetails(session.user.id, id);

  if (!roadmap) {
    redirect("/dashboard/roadmap");
  }

  return <RoadmapDetailClient roadmap={roadmap} />;
}
