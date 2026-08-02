export const dynamic = "force-dynamic";

import React from "react";
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { getCompanyIntelligence } from "@/lib/services/companyIntelligence";
import CompanyReadinessClient from "./CompanyReadinessClient";

export default async function CompanyReadinessPage() {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/login");
  }

  const intelligenceData = await getCompanyIntelligence(session.user.id);

  return <CompanyReadinessClient initialData={intelligenceData} />;
}
