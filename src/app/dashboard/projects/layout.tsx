"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Grid,
  Sparkles,
  FileSearch,
  Github,
  Award
} from "lucide-react";

export default function ProjectsLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  const tabs = [
    { href: "/dashboard/projects", label: "Dashboard", icon: Grid },
    { href: "/dashboard/projects/recommendations", label: "Recommendations", icon: Sparkles },
    { href: "/dashboard/projects/review", label: "Project Review", icon: FileSearch },
    { href: "/dashboard/projects/github", label: "GitHub Audit", icon: Github },
  ];

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Title block */}
      <div className="flex flex-col gap-0.5 border-b border-border/40 pb-4">
        <h1 className="font-heading text-xl md:text-2xl font-bold tracking-tight flex items-center gap-2">
          <Award className="w-5.5 h-5.5 text-primary" /> AI Project Mentor & Portfolio Intelligence
        </h1>
        <p className="text-muted-foreground text-xs font-medium">
          Build high-value target projects, evaluate recruiter-appeal code quality, and audit your developer footprint
        </p>
      </div>

      {/* Tabs */}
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

      {/* Sub page contents */}
      <div>{children}</div>
    </div>
  );
}
