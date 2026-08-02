"use client";

import React from "react";
import { motion } from "framer-motion";
import { Sparkles, Trophy, Award, Flame, Zap, ShieldCheck } from "lucide-react";

export function CommunitySection() {
  const leaderboard = [
    { rank: "01", name: "Aarav Sharma", xp: "14,850 XP", badge: "Google Placed", role: "Full Stack SDE", streak: "42 Days" },
    { rank: "02", name: "Priya Patel", xp: "13,920 XP", badge: "Microsoft Placed", role: "Backend Architect", streak: "38 Days" },
    { rank: "03", name: "Rohan Verma", xp: "12,650 XP", badge: "Amazon Placed", role: "Cloud Engineer", streak: "29 Days" },
    { rank: "04", name: "Neha Gupta", xp: "11,400 XP", badge: "Meta Ready", role: "AI Specialist", streak: "25 Days" },
  ];

  return (
    <section id="community" className="py-32 relative bg-[#050816] overflow-hidden border-t border-white/10">
      
      {/* Radial Backlight */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[500px] bg-[#F59E0B]/10 blur-[180px] pointer-events-none rounded-full" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-16">
        
        {/* Header */}
        <div className="text-center space-y-4 max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full border border-[#F59E0B]/30 bg-[#F59E0B]/10 text-xs font-extrabold text-[#F59E0B]">
            <Sparkles className="w-3.5 h-3.5" /> SECTION 09 • COMMUNITY & LEADERBOARD
          </div>
          <h2 className="text-4xl sm:text-6xl font-extrabold text-white tracking-tight font-heading">
            Gamified Career XP. <br />
            <span className="text-gradient-gold">Compete & Get Placed.</span>
          </h2>
          <p className="text-slate-400 text-base sm:text-lg font-medium">
            Earn badges, maintain daily practice streaks, climb candidate leaderboards, and get scouted by recruiters.
          </p>
        </div>

        {/* Leaderboard Table Container */}
        <div className="max-w-4xl mx-auto rounded-3xl border border-white/10 bg-[#0B1120] p-8 shadow-[0_30px_100px_rgba(0,0,0,0.8)] space-y-6 backdrop-blur-2xl">
          
          <div className="flex items-center justify-between border-b border-white/10 pb-4">
            <span className="text-xs font-extrabold text-white font-mono flex items-center gap-2">
              <Trophy className="w-4 h-4 text-[#F59E0B]" /> Global Candidate XP Leaderboard • Top 1%
            </span>
            <span className="px-3 py-1 rounded-full bg-[#F59E0B]/20 text-[#F59E0B] text-xs font-extrabold">
              Weekly Reset
            </span>
          </div>

          <div className="space-y-3">
            {leaderboard.map((user, idx) => (
              <motion.div
                key={idx}
                whileHover={{ scale: 1.01, backgroundColor: "rgba(255, 255, 255, 0.06)" }}
                className="p-4 rounded-2xl bg-white/3 border border-white/8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 transition-all duration-300"
              >
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-[#F59E0B]/20 text-[#F59E0B] font-extrabold flex items-center justify-center text-sm font-heading border border-[#F59E0B]/30">
                    #{user.rank}
                  </div>
                  <div>
                    <div className="font-extrabold text-white text-sm flex items-center gap-2">
                      {user.name}
                      <span className="px-2.5 py-0.5 rounded-full bg-[#38BDF8]/20 text-[#38BDF8] text-[10px]">
                        {user.badge}
                      </span>
                    </div>
                    <div className="text-xs text-slate-400 font-medium">
                      {user.role}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-6">
                  <div className="flex items-center gap-1.5 text-xs font-extrabold text-amber-400">
                    <Flame className="w-4 h-4 fill-amber-400 text-amber-400" />
                    <span>{user.streak}</span>
                  </div>
                  <div className="text-sm font-extrabold text-white font-heading font-mono">
                    {user.xp}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

        </div>

      </div>
    </section>
  );
}
