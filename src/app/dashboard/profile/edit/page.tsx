export const dynamic = "force-dynamic";

import React from "react";
import { getProfileData } from "@/lib/actions/profile";
import { redirect } from "next/navigation";
import ProfileEditForm from "./ProfileEditForm";

export default async function ProfileEditPage() {
  const response = await getProfileData();

  if (!response.success || !response.user) {
    redirect("/login");
  }

  return <ProfileEditForm user={response.user} />;
}
