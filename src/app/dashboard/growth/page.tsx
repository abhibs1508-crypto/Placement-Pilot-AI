export const dynamic = "force-dynamic";

import React from "react";
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import GrowthDashboardClient from "./GrowthDashboardClient";

export default async function GrowthPage() {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/login");
  }

  return <GrowthDashboardClient />;
}
