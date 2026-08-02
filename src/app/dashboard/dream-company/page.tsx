export const dynamic = "force-dynamic";

import React from "react";
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { getCompanyIntelligence } from "@/lib/services/companyIntelligence";
import DreamCompanyClient from "./DreamCompanyClient";

export default async function DreamCompanyPage() {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/login");
  }

  const intelligenceData = await getCompanyIntelligence(session.user.id);

  return <DreamCompanyClient initialData={intelligenceData} />;
}
