export const dynamic = "force-dynamic";

import React from "react";
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import CompanyComparisonClient from "./CompanyComparisonClient";

export default async function CompanyComparisonPage() {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/login");
  }

  return <CompanyComparisonClient />;
}
