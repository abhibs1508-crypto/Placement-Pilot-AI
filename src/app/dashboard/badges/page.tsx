export const dynamic = "force-dynamic";

import React from "react";
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { getGamificationOverview } from "@/lib/services/gamification";
import BadgesClient from "./BadgesClient";

export default async function BadgesPage() {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/login");
  }

  const overview = await getGamificationOverview(session.user.id);

  return <BadgesClient initialData={overview} />;
}
