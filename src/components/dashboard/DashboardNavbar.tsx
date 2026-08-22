"use client";

import React, { useState } from "react";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  Bot,
  Bell,
  User,
  Sparkles,
  Command,
  CheckCircle2,
  AlertTriangle,
  Zap,
  Menu
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { LogoutButton } from "@/components/auth/logout-button";

interface DashboardNavbarProps {
  onOpenCommandPalette: () => void;
  onToggleSidebarMobile?: () => void;
}

export function DashboardNavbar({ onOpenCommandPalette, onToggleSidebarMobile }: DashboardNavbarProps) {
  const pathname = usePathname();
  const [showNotifications, setShowNotifications] = useState(false);
  const { dbUser } = useAuth();

  const notifications = [
    { id: 1, title: "System Design Risk Alert", desc: "Distributed Cache topic requires practice for Google SDE round.", time: "10m ago", icon: AlertTriangle, color: "text-amber-400" },
    { id: 2, title: "Resume Audit Updated", desc: "ATS score increased to 96% after Next.js project addition.", time: "1h ago", icon: CheckCircle2, color: "text-emerald-400" },
    { id: 3, title: "Mock Interview Review", desc: "VERBAL fluently score logged at 9.4/10 in Technical SDE round.", time: "3h ago", icon: Zap, color: "text-[#38BDF8]" },
  ];

  const getPageTitle = () => {
    if (pathname === "/dashboard") return "Career Command Center";
    const segment = pathname.split("/").pop() || "Dashboard";
    return segment.replace(/-/g, " ").replace(/\b\w/g, (l) => l.toUpperCase());
  };

  return (
    <header className="h-16 px-4 md:px-8 border-b border-white/10 bg-[#050816]/80 backdrop-blur-2xl flex items-center justify-between gap-4 sticky top-0 z-30">
      
      {/* Page Title & Mobile Toggle */}
      <div className="flex items-center gap-3">
        {onToggleSidebarMobile && (
          <button
            onClick={onToggleSidebarMobile}
            className="md:hidden p-2 rounded-xl bg-white/5 border border-white/10 text-slate-300"
          >
            <Menu className="w-5 h-5" />
          </button>
        )}

        <div>
          <h1 className="text-base sm:text-lg font-extrabold text-white tracking-tight font-heading flex items-center gap-2">
            {getPageTitle()}
          </h1>
        </div>
      </div>

      {/* Center Search Command Palette Trigger Button */}
      <button
        onClick={onOpenCommandPalette}
        className="hidden sm:flex items-center gap-3 px-4 py-2 rounded-xl bg-white/4 border border-white/8 text-slate-400 hover:text-white hover:border-white/20 hover:bg-white/8 transition-all w-64 md:w-80 justify-between text-xs font-semibold"
      >
        <span className="flex items-center gap-2">
          <Search className="w-4 h-4 text-[#38BDF8]" />
          <span>Search or type command...</span>
        </span>
        <span className="px-2 py-0.5 rounded bg-white/10 text-[10px] font-mono text-slate-300 border border-white/10 flex items-center gap-1">
          <Command className="w-3 h-3 text-[#38BDF8]" /> K
        </span>
      </button>

      {/* Right Controls */}
      <div className="flex items-center gap-3">
        {/* Live AI Agent Status Indicator Pill */}
        <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-extrabold font-mono">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
          <span>PILOT AI ONLINE • 12ms</span>
        </div>

        {/* Notifications Dropdown Drawer */}
        <div className="relative">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="relative p-2.5 rounded-xl bg-white/4 border border-white/8 text-slate-300 hover:text-white hover:border-white/20 transition-all"
          >
            <Bell className="w-4 h-4" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#38BDF8] animate-ping" />
          </button>

          <AnimatePresence>
            {showNotifications && (
              <motion.div
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.95 }}
                className="absolute right-0 mt-3 w-80 rounded-2xl border border-white/10 bg-[#0B1120] p-4 shadow-[0_20px_60px_rgba(0,0,0,0.8)] space-y-3 z-50 backdrop-blur-2xl"
              >
                <div className="flex items-center justify-between border-b border-white/10 pb-2 text-xs font-extrabold text-white">
                  <span>System Intelligence Alerts</span>
                  <span className="text-[10px] font-mono text-[#38BDF8]">3 New</span>
                </div>

                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {notifications.map((n) => {
                    const Icon = n.icon;
                    return (
                      <div key={n.id} className="p-2.5 rounded-xl bg-white/3 border border-white/6 space-y-1 text-xs">
                        <div className="flex items-center justify-between">
                          <span className={`font-extrabold flex items-center gap-1.5 ${n.color}`}>
                            <Icon className="w-3.5 h-3.5" /> {n.title}
                          </span>
                          <span className="text-[10px] text-slate-500 font-mono">{n.time}</span>
                        </div>
                        <p className="text-[11px] text-slate-300 font-medium leading-tight">
                          {n.desc}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Candidate Avatar & Profile details */}
        {dbUser ? (
          <div className="flex items-center gap-3">
            {/* User Name */}
            <span className="hidden sm:inline-block text-xs font-semibold text-slate-300">
              {dbUser.fullName || dbUser.email}
            </span>

            {/* Profile Image / Avatar */}
            <div className="relative group">
              {dbUser.avatar ? (
                <img
                  src={dbUser.avatar}
                  alt={dbUser.fullName || "User Avatar"}
                  className="w-9 h-9 rounded-xl border border-white/20 shadow-md object-cover cursor-pointer"
                />
              ) : (
                <div className="w-9 h-9 rounded-xl bg-[#38BDF8]/20 border border-[#38BDF8]/30 flex items-center justify-center font-extrabold text-xs text-[#38BDF8] shadow-[0_0_15px_rgba(56,189,248,0.2)] cursor-pointer">
                  <User className="w-4 h-4 text-[#38BDF8]" />
                </div>
              )}

              {/* Hover Dropdown for Logout */}
              <div className="absolute right-0 mt-2 w-36 rounded-xl border border-white/10 bg-[#0B1120] p-1 shadow-lg opacity-0 pointer-events-none group-hover:opacity-100 group-hover:pointer-events-auto transition-all z-50">
                <LogoutButton />
              </div>
            </div>
          </div>
        ) : (
          <div className="w-9 h-9 rounded-xl bg-[#38BDF8]/20 border border-[#38BDF8]/30 flex items-center justify-center font-extrabold text-xs text-[#38BDF8] shadow-[0_0_15px_rgba(56,189,248,0.2)]">
            <User className="w-4 h-4 text-[#38BDF8]" />
          </div>
        )}
      </div>

    </header>
  );
}
