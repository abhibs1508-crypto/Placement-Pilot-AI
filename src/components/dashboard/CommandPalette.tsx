"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  Sparkles,
  Bot,
  FileText,
  Briefcase,
  Target,
  Building2,
  Trophy,
  Award,
  Map,
  MessageSquare,
  TrendingUp,
  User,
  Zap,
  ArrowRight,
  Command,
  X
} from "lucide-react";

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
}

export function CommandPalette({ isOpen, onClose }: CommandPaletteProps) {
  const router = useRouter();
  const [query, setQuery] = useState("");

  const commands = [
    { id: "overview", name: "Career Command Center", category: "Navigation", href: "/dashboard", icon: Target },
    { id: "agent", name: "AI Career Agent (Pilot AI)", category: "AI Tools", href: "/dashboard/agent", icon: Bot },
    { id: "growth", name: "AI Growth Center", category: "AI Tools", href: "/dashboard/growth", icon: Sparkles },
    { id: "predictor", name: "Placement Predictor", category: "Intelligence", href: "/dashboard/predictor", icon: Target },
    { id: "resume", name: "Resume Intelligence Audit", category: "Core Modules", href: "/dashboard/resume", icon: FileText },
    { id: "roadmap", name: "Interactive Skill Tree Roadmaps", category: "Core Modules", href: "/dashboard/roadmap", icon: Map },
    { id: "interview", name: "AI Voice Mock Interview Studio", category: "Core Modules", href: "/dashboard/interview", icon: MessageSquare },
    { id: "company-hub", name: "Dream Company Intelligence", category: "Companies", href: "/dashboard/company-hub", icon: Building2 },
    { id: "leaderboard", name: "Candidate XP Leaderboard", category: "Community", href: "/dashboard/leaderboard", icon: Trophy },
    { id: "badges", name: "Achievements & Badges", category: "Community", href: "/dashboard/badges", icon: Award },
    { id: "profile", name: "Edit Candidate Profile", category: "Settings", href: "/dashboard/profile/edit", icon: User },
  ];

  const filtered = query.trim() === ""
    ? commands
    : commands.filter((c) =>
        c.name.toLowerCase().includes(query.toLowerCase()) ||
        c.category.toLowerCase().includes(query.toLowerCase())
      );

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        if (isOpen) onClose();
        else {
          // Open handled by parent or state toggle
        }
      }
      if (e.key === "Escape" && isOpen) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4 bg-[#050816]/80 backdrop-blur-xl">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: -10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: -10 }}
          transition={{ duration: 0.2 }}
          className="w-full max-w-xl rounded-2xl border border-white/10 bg-[#0B1120] shadow-[0_20px_80px_rgba(0,0,0,0.9)] overflow-hidden space-y-0"
        >
          {/* Header Search Input */}
          <div className="flex items-center gap-3 px-4 py-3.5 border-b border-white/10 bg-white/4">
            <Search className="w-4 h-4 text-[#38BDF8] shrink-0" />
            <input
              type="text"
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Type a command or search modules... (e.g. 'Resume', 'Interview', 'Google')"
              className="w-full bg-transparent text-sm text-white placeholder-slate-500 focus:outline-none font-medium"
            />
            <button
              onClick={onClose}
              className="p-1 rounded-lg hover:bg-white/10 text-slate-400 hover:text-white transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Results List */}
          <div className="max-h-80 overflow-y-auto p-2 space-y-1">
            {filtered.length > 0 ? (
              filtered.map((cmd) => {
                const Icon = cmd.icon;
                return (
                  <button
                    key={cmd.id}
                    onClick={() => {
                      router.push(cmd.href);
                      onClose();
                    }}
                    className="w-full flex items-center justify-between p-3 rounded-xl hover:bg-white/6 text-left group transition-all text-xs font-semibold text-slate-300 hover:text-white"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-[#38BDF8] group-hover:scale-110 transition-transform">
                        <Icon className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="text-white font-bold">{cmd.name}</div>
                        <div className="text-[10px] text-slate-400 font-mono">{cmd.category}</div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 text-slate-500 group-hover:text-[#38BDF8] text-[10px] font-mono">
                      <span>Jump</span>
                      <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                    </div>
                  </button>
                );
              })
            ) : (
              <div className="p-8 text-center text-xs text-slate-400 font-medium">
                No commands matching "{query}" found.
              </div>
            )}
          </div>

          {/* Footer Shortcuts hint */}
          <div className="px-4 py-2.5 bg-white/3 border-t border-white/10 flex items-center justify-between text-[11px] text-slate-400 font-mono">
            <div className="flex items-center gap-2">
              <span className="px-1.5 py-0.5 rounded bg-white/10 text-white font-bold">↑↓</span> navigate
              <span className="px-1.5 py-0.5 rounded bg-white/10 text-white font-bold">↵</span> select
            </div>
            <div className="flex items-center gap-1">
              <Command className="w-3 h-3 text-[#38BDF8]" /> Raycast Engine Active
            </div>
          </div>

        </motion.div>
      </div>
    </AnimatePresence>
  );
}
