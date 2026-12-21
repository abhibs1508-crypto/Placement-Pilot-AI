"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Target,
  Bot,
  Sparkles,
  FileText,
  Map,
  MessageSquare,
  Building2,
  Trophy,
  Award,
  Users,
  Briefcase,
  TrendingUp,
  LogOut,
  ChevronLeft,
  ChevronRight,
  User,
  ShieldCheck,
  Code,
  Compass
} from "lucide-react";
import { logoutUser } from "@/lib/actions/auth";

interface DashboardSidebarProps {
  collapsed: boolean;
  onToggle: () => void;
  userName?: string;
  userEmail?: string;
}

export function DashboardSidebar({
  collapsed,
  onToggle,
  userName = "Candidate",
  userEmail = "candidate@pilot.ai"
}: DashboardSidebarProps) {
  const pathname = usePathname();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "b") {
        e.preventDefault();
        onToggle();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onToggle]);

  const navGroups = [
    {
      group: "Career Intelligence",
      items: [
        { name: "Command Center", href: "/dashboard", icon: Target },
        { name: "Career Recommendations", href: "/career-recommendations", icon: Compass },
        { name: "Pilot AI Agent", href: "/dashboard/agent", icon: Bot },
        { name: "AI Growth Center", href: "/dashboard/growth", icon: Sparkles },
        { name: "Placement Predictor", href: "/dashboard/predictor", icon: Compass },
      ]
    },
    {
      group: "Resume & Portfolio",
      items: [
        { name: "Resume Intelligence", href: "/dashboard/resume", icon: FileText },
        { name: "Candidate Profile", href: "/dashboard/profile/edit", icon: User },
        { name: "Project Mentor", href: "/dashboard/projects", icon: Code },
      ]
    },
    {
      group: "Skill Roadmaps",
      items: [
        { name: "Interactive Skill Tree", href: "/dashboard/roadmap", icon: Map },
        { name: "Mock Interview Studio", href: "/dashboard/interview", icon: MessageSquare },
      ]
    },
    {
      group: "Company Hub",
      items: [
        { name: "Target Companies", href: "/dashboard/company-hub", icon: Building2 },
        { name: "Company Comparison", href: "/dashboard/company-comparison", icon: TrendingUp },
      ]
    },
    {
      group: "Growth & Community",
      items: [
        { name: "Placement Readiness", href: "/dashboard/readiness", icon: ShieldCheck },
        { name: "Job Match Engine", href: "/dashboard/job-match", icon: Briefcase },
        { name: "XP Leaderboard", href: "/dashboard/leaderboard", icon: Trophy },
        { name: "Badges & Streaks", href: "/dashboard/badges", icon: Award },
        { name: "Community Feed", href: "/dashboard/community", icon: Users },
      ]
    }
  ];

  return (
    <aside
      className={`fixed md:static inset-y-0 left-0 z-40 bg-[#050816]/95 backdrop-blur-2xl border-r border-white/10 flex flex-col justify-between transition-all duration-300 ${
        collapsed ? "w-20" : "w-64"
      }`}
    >
      {/* Header Logo & Collapse Button */}
      <div className="h-16 px-4 flex items-center justify-between border-b border-white/10 shrink-0">
        <Link href="/dashboard" className="flex items-center gap-3 group overflow-hidden">
          <div className="relative shrink-0">
            <div className="absolute -inset-1 rounded-xl bg-gradient-to-r from-[#38BDF8] to-[#8B5CF6] opacity-40 blur-md group-hover:opacity-100 transition-opacity" />
            <Image
              src="/sortlogo.png"
              alt="PlacementPilot AI"
              width={140}
              height={36}
              className={`h-8 w-auto object-contain relative z-10 transition-all ${collapsed ? "w-8 overflow-hidden object-left" : ""}`}
              priority
            />
          </div>
        </Link>

        <button
          onClick={onToggle}
          title="Toggle Sidebar (Ctrl + B)"
          className="p-1.5 rounded-xl bg-white/5 border border-white/10 text-slate-400 hover:text-white hover:bg-white/10 transition-all hidden md:flex items-center justify-center"
        >
          {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>
      </div>

      {/* Navigation Groups */}
      <div className="flex-1 overflow-y-auto p-3 space-y-6">
        {navGroups.map((grp, gIdx) => (
          <div key={gIdx} className="space-y-1.5">
            {!collapsed && (
              <div className="px-3 text-[10px] font-extrabold uppercase tracking-widest text-slate-500 font-mono">
                {grp.group}
              </div>
            )}

            {grp.items.map((item) => {
              const isActive = pathname === item.href;
              const Icon = item.icon;

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  title={collapsed ? item.name : undefined}
                  className={`group relative flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold transition-all duration-200 ${
                    isActive
                      ? "bg-white/10 text-[#38BDF8] border border-[#38BDF8]/40 shadow-[0_0_20px_rgba(56,189,248,0.2)]"
                      : "text-slate-400 hover:text-white hover:bg-white/5"
                  }`}
                >
                  <Icon
                    className={`w-4 h-4 shrink-0 transition-colors ${
                      isActive ? "text-[#38BDF8]" : "text-slate-400 group-hover:text-white"
                    }`}
                  />
                  {!collapsed && <span className="truncate">{item.name}</span>}

                  {isActive && !collapsed && (
                    <motion.div
                      layoutId="activePill"
                      className="absolute right-2 w-1.5 h-1.5 rounded-full bg-[#38BDF8] shadow-[0_0_8px_#38BDF8]"
                    />
                  )}
                </Link>
              );
            })}
          </div>
        ))}
      </div>

      {/* Footer User Drawer */}
      <div className="p-3 border-t border-white/10 shrink-0 space-y-2">
        <div className={`flex items-center gap-3 p-2.5 rounded-xl bg-white/4 border border-white/8 ${collapsed ? "justify-center" : ""}`}>
          <div className="w-8 h-8 rounded-xl bg-[#38BDF8]/20 border border-[#38BDF8]/30 flex items-center justify-center font-extrabold text-xs text-[#38BDF8] shrink-0">
            {userName.charAt(0).toUpperCase()}
          </div>
          {!collapsed && (
            <div className="flex-1 overflow-hidden text-left">
              <div className="text-xs font-extrabold text-white truncate">{userName}</div>
              <div className="text-[10px] text-slate-400 truncate font-mono">{userEmail}</div>
            </div>
          )}
        </div>

        <button
          onClick={async () => {
            await logoutUser();
          }}
          className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-bold text-rose-400 hover:bg-rose-500/10 hover:text-rose-300 transition-all ${
            collapsed ? "justify-center" : ""
          }`}
        >
          <LogOut className="w-4 h-4 shrink-0" />
          {!collapsed && <span>Sign Out</span>}
        </button>
      </div>

    </aside>
  );
}
