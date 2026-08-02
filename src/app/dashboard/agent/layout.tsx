"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bot,
  MessageSquare,
  CheckSquare,
  Calendar,
  Sparkles
} from "lucide-react";

export default function AgentLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  const tabs = [
    { href: "/dashboard/agent", label: "Command Center", icon: Bot },
    { href: "/dashboard/agent/chat", label: "Copilot Chat", icon: MessageSquare },
    { href: "/dashboard/agent/tasks", label: "Smart Tasks", icon: CheckSquare },
    { href: "/dashboard/agent/review", label: "Weekly & Monthly Reviews", icon: Calendar },
  ];

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Header */}
      <div className="flex flex-col gap-0.5 border-b border-border/40 pb-4">
        <h1 className="font-heading text-xl md:text-2xl font-bold tracking-tight flex items-center gap-2">
          <Bot className="w-6 h-6 text-primary" /> Pilot AI: Proactive Career Agent & Copilot
        </h1>
        <p className="text-muted-foreground text-xs font-medium">
          Your 24/7 personal career mentor tracking growth, identifying bottlenecks, executing What-If simulations, and guiding placement success
        </p>
      </div>

      {/* Navigation Tabs */}
      <div className="flex items-center gap-2 border-b border-border/40 pb-px overflow-x-auto">
        {tabs.map((tab) => {
          const isActive = pathname === tab.href;
          const Icon = tab.icon;

          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={`flex items-center gap-1.5 px-4 py-2.5 text-xs font-bold border-b-2 transition-all shrink-0 ${
                isActive
                  ? "border-primary text-primary"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              <Icon className="w-4 h-4" /> {tab.label}
            </Link>
          );
        })}
      </div>

      {/* Sub page content */}
      <div>{children}</div>
    </div>
  );
}
