export const dynamic = "force-dynamic";

import React from "react";
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import AgentChatClient from "./AgentChatClient";

export default async function AgentChatPage() {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/login");
  }

  return <AgentChatClient userName={session.user.name || "Student"} />;
}
