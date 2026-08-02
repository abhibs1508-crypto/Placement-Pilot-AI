export const dynamic = "force-dynamic";

import React from "react";
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { getGamificationOverview } from "@/lib/services/gamification";
import CommunityClient from "./CommunityClient";

export default async function CommunityPage() {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/login");
  }

  const overview = await getGamificationOverview(session.user.id);

  return <CommunityClient initialData={overview} />;
}
