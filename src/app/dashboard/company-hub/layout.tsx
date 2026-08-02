"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Building2,
  CheckCircle2,
  Swords,
  Sparkles
} from "lucide-react";

export default function CompanyHubLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  const tabs = [
    { href: "/dashboard/company-hub", label: "Knowledge Hub", icon: Building2 },
    { href: "/dashboard/company-readiness", label: "Company Readiness", icon: CheckCircle2 },
    { href: "/dashboard/company-comparison", label: "Company Battle", icon: Swords },
    { href: "/dashboard/dream-company", label: "Dream Company Coach", icon: Sparkles },
  ];

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Title Header */}
      <div className="flex flex-col gap-0.5 border-b border-border/40 pb-4">
        <h1 className="font-heading text-xl md:text-2xl font-bold tracking-tight flex items-center gap-2">
          <Building2 className="w-6 h-6 text-primary" /> AI Company Intelligence Hub & Dream Coach
        </h1>
        <p className="text-muted-foreground text-xs font-medium">
          Discover hiring requirements, analyze skill gaps, battle compare tech recruiters, and follow personalized dream company roadmaps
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
