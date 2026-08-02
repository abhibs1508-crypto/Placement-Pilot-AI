export const dynamic = "force-dynamic";

import React from "react";
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { getAgentOverview } from "@/lib/services/careerAgent";
import AgentTasksClient from "./AgentTasksClient";

export default async function AgentTasksPage() {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/login");
  }

  const overview = await getAgentOverview(session.user.id);

  return <AgentTasksClient initialData={overview} />;
}
