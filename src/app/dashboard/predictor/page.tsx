export const dynamic = "force-dynamic";

import React from "react";
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import PredictorDashboardClient from "./PredictorDashboardClient";

export default async function PredictorPage() {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/login");
  }

  return <PredictorDashboardClient />;
}
