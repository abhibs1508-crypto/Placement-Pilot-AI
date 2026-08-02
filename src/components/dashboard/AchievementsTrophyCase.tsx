"use client";

import React from "react";
import { motion } from "framer-motion";
import { Trophy, Award, Flame, Star, ShieldCheck, Sparkles } from "lucide-react";

export function AchievementsTrophyCase() {
  const badges = [
    { title: "Google Ready", desc: "Achieved >80% Google SDE target match rate", icon: Trophy, color: "#F59E0B", status: "Unlocked" },
    { title: "100 Day Streak", desc: "Logged practice sessions for 100 consecutive days", icon: Flame, color: "#38BDF8", status: "Unlocked" },
    { title: "Resume Master", desc: "Scored >95% ATS readability rating", icon: Award, color: "#10B981", status: "Unlocked" },
    { title: "System Architect", desc: "Unlocked all system design milestone nodes", icon: ShieldCheck, color: "#8B5CF6", status: "In Progress" },
  ];

  return (
    <div className="rounded-3xl border border-white/10 bg-[#0B1120] p-6 sm:p-8 shadow-[0_20px_80px_rgba(0,0,0,0.8)] backdrop-blur-2xl space-y-6">
      
      <div className="flex items-center justify-between border-b border-white/10 pb-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-widest text-[#F59E0B] font-mono">
            <Trophy className="w-4 h-4" /> SECTION 10 • ACHIEVEMENTS TROPHY CASE
          </div>
          <h3 className="text-xl font-extrabold text-white font-heading mt-1">
            Candidate Prestige & Verified Badges
          </h3>
        </div>
        <span className="px-3 py-1 rounded-full bg-[#F59E0B]/20 text-[#F59E0B] text-xs font-extrabold font-mono">
          3 / 4 Unlocked
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {badges.map((b, idx) => {
          const Icon = b.icon;
          return (
            <motion.div
              key={idx}
              whileHover={{ y: -6, scale: 1.02 }}
              className="p-5 rounded-2xl bg-white/4 border border-white/8 space-y-3 text-center flex flex-col items-center justify-between relative overflow-hidden group"
            >
              <div
                className="w-12 h-12 rounded-2xl flex items-center justify-center border shadow-lg group-hover:scale-110 transition-transform"
                style={{
                  backgroundColor: `${b.color}20`,
                  borderColor: `${b.color}40`,
                  color: b.color
                }}
              >
                <Icon className="w-6 h-6" />
              </div>

              <div className="space-y-1">
                <h4 className="text-sm font-extrabold text-white font-heading">{b.title}</h4>
                <p className="text-[11px] text-slate-400 font-medium leading-snug">{b.desc}</p>
              </div>

              <span
                className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold font-mono"
                style={{
                  backgroundColor: `${b.color}20`,
                  color: b.color
                }}
              >
                {b.status}
              </span>
            </motion.div>
          );
        })}
      </div>

    </div>
  );
}
