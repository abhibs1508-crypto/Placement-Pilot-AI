export const dynamic = "force-dynamic";

import React from "react";
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { getLeaderboardData } from "@/lib/services/gamification";
import LeaderboardClient from "./LeaderboardClient";

export default async function LeaderboardPage() {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/login");
  }

  const initialLeaderboard = await getLeaderboardData("Overall");

  return <LeaderboardClient initialData={initialLeaderboard} />;
}
