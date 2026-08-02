"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Sparkles,
  LayoutDashboard,
  FileText,
  Briefcase,
  Map,
  MessageSquare,
  TrendingUp,
  LogOut,
  User,
  Award,
  Code,
  Target,
  Building2,
  Trophy,
  Users,
  Bot,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { logoutUser } from "@/lib/actions/auth";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  const navigation = [
    { name: "Overview", href: "/dashboard", icon: LayoutDashboard },
    { name: "AI Career Agent", href: "/dashboard/agent", icon: Bot },
    { name: "AI Growth Center", href: "/dashboard/growth", icon: Sparkles },
    { name: "Placement Predictor", href: "/dashboard/predictor", icon: Target },
    { name: "Company Hub", href: "/dashboard/company-hub", icon: Building2 },
    { name: "Leaderboard", href: "/dashboard/leaderboard", icon: Trophy },
    { name: "Challenges", href: "/dashboard/challenges", icon: Target },
    { name: "Badges & Streaks", href: "/dashboard/badges", icon: Award },
    { name: "Community Feed", href: "/dashboard/community", icon: Users },
    { name: "Resume Analysis", href: "/dashboard/resume", icon: FileText },
    { name: "Job Match Engine", href: "/dashboard/job-match", icon: Briefcase },
    { name: "Placement Readiness", href: "/dashboard/readiness", icon: Award },
    { name: "AI Roadmaps", href: "/dashboard/roadmap", icon: Map },
    { name: "Project Mentor", href: "/dashboard/projects", icon: Code },
    { name: "Mock Interviews", href: "/dashboard/interview", icon: MessageSquare },
    { name: "Placement Tracking", href: "/dashboard/tracking", icon: TrendingUp },
  ];

  return (
    <div className="flex h-screen w-full overflow-hidden bg-background">
      {/* Sidebar - Desktop */}
      <aside className="hidden md:flex md:w-64 md:flex-col border-r border-border bg-card">
        {/* Sidebar Header */}
        <div className="flex h-16 items-center px-6 gap-2 border-b border-border/60">
          <Sparkles className="w-5 h-5 text-primary" />
          <span className="font-heading font-bold text-lg bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
            PlacementPilot AI
          </span>
        </div>

        {/* Sidebar Nav Links */}
        <nav className="flex-1 space-y-1 px-4 py-6 overflow-y-auto">
          {navigation.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.name}
                href={item.href}
                className={cn(
                  "group flex items-center px-3 py-2 text-sm font-medium rounded-lg transition-all duration-200",
                  isActive
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
              >
                <item.icon
                  className={cn(
                    "mr-3 h-5 w-5 shrink-0 transition-colors duration-200",
                    isActive ? "text-primary" : "text-muted-foreground group-hover:text-foreground"
                  )}
                />
                {item.name}
              </Link>
            );
          })}
        </nav>

        {/* Sidebar Footer */}
        <div className="p-4 border-t border-border/60">
          <div className="flex items-center gap-3 px-3 py-2 rounded-lg bg-muted/40 mb-3">
            <div className="h-8 w-8 rounded-full bg-secondary/15 flex items-center justify-center text-secondary font-bold text-sm">
              JD
            </div>
            <div className="flex-1 overflow-hidden">
              <p className="text-xs font-semibold truncate">John Doe</p>
              <p className="text-[10px] text-muted-foreground truncate">john.doe@university.edu</p>
            </div>
          </div>
          <Button
            variant="ghost"
            className="w-full justify-start text-danger hover:bg-danger/10 hover:text-danger h-9"
            onClick={async () => {
              await logoutUser();
            }}
          >
            <LogOut className="mr-3 h-4 w-4" />
            Sign Out
          </Button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex flex-col flex-1 overflow-hidden">
        {/* Header */}
        <header className="flex h-16 items-center justify-between border-b border-border bg-card px-6 md:px-8">
          <div className="flex items-center md:hidden gap-2">
            {/* Mobile Title */}
            <Sparkles className="w-5 h-5 text-primary animate-pulse" />
            <span className="font-heading font-bold text-base bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
              PlacementPilot AI
            </span>
          </div>
          <div className="hidden md:block">
            <h2 className="font-heading text-lg font-semibold capitalize">
              {pathname === "/dashboard"
                ? "Overview"
                : pathname.split("/").pop()?.replace("-", " ") || "Dashboard"}
            </h2>
          </div>
          <div className="flex items-center gap-4">
            <span className="inline-flex items-center gap-1 text-xs bg-success/15 text-success font-semibold px-2.5 py-1 rounded-full">
              <span className="w-1.5 h-1.5 rounded-full bg-success animate-ping" />
              Ready for Sprints
            </span>
            <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-primary">
              <User className="w-4 h-4" />
            </div>
          </div>
        </header>

        {/* Scrollable Viewport */}
        <main className="flex-1 overflow-y-auto bg-background/50 p-6 md:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
