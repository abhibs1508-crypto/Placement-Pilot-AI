export const dynamic = "force-dynamic";

import React from "react";
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { getAgentOverview } from "@/lib/services/careerAgent";
import AgentDashboardClient from "./AgentDashboardClient";

export default async function AgentPage() {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/login");
  }

  const overview = await getAgentOverview(session.user.id);

  return <AgentDashboardClient initialData={overview} />;
}
