"use client";

import React from "react";
import { motion } from "framer-motion";
import { Sparkles, Activity, Target, ShieldCheck, TrendingUp, CheckSquare, Briefcase } from "lucide-react";

interface CommandCenterHeroProps {
  userName: string;
  targetRole: string;
  completionPercentage: number;
}

export function CommandCenterHero({ userName, targetRole, completionPercentage }: CommandCenterHeroProps) {
  const todayFormatted = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <div className="relative rounded-3xl border border-white/10 bg-gradient-to-r from-[#0B1120] via-[#050816] to-[#0B1120] p-6 sm:p-10 shadow-[0_30px_100px_rgba(0,0,0,0.8)] overflow-hidden backdrop-blur-2xl space-y-8">
      
      {/* Background Aurora Glow */}
      <div className="absolute top-0 right-0 w-[500px] h-[300px] bg-gradient-to-bl from-[#38BDF8]/20 via-[#8B5CF6]/15 to-transparent blur-3xl pointer-events-none rounded-full" />
      <div className="absolute bottom-0 left-0 w-[400px] h-[200px] bg-[#22D3EE]/10 blur-3xl pointer-events-none rounded-full" />

      {/* Hero Greeting & Target Role */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-widest text-[#38BDF8] font-mono">
            <Sparkles className="w-4 h-4 text-[#38BDF8] animate-pulse" />
            <span>{todayFormatted} • ACTIVE OPERATING SYSTEM SESSION</span>
          </div>

          <h2 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight font-heading">
            Good Morning, <span className="text-gradient-cyan">{userName}</span> 👋
          </h2>

          <p className="text-sm text-slate-400 font-medium max-w-2xl leading-relaxed">
            Your personal AI Career Command Center is active. High probability target roadmap generated for <strong className="text-white">{targetRole}</strong>.
          </p>
        </div>

        {/* Target Role Badge */}
        <div className="p-4 rounded-2xl bg-white/4 border border-white/8 backdrop-blur-md shrink-0 space-y-1">
          <span className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400 block font-mono">TARGET ROLE</span>
          <div className="text-sm font-extrabold text-white flex items-center gap-2">
            <Briefcase className="w-4 h-4 text-[#38BDF8]" />
            {targetRole}
          </div>
        </div>
      </div>

      {/* 5 Live Health Metrics Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 relative z-10">
        
        {/* Metric 1 */}
        <motion.div
          whileHover={{ y: -4 }}
          className="p-4 rounded-2xl bg-white/4 border border-white/8 space-y-1 shadow-lg"
        >
          <div className="flex justify-between items-center text-[11px] font-extrabold text-slate-400">
            <span>Career Health</span>
            <Activity className="w-3.5 h-3.5 text-[#38BDF8]" />
          </div>
          <div className="text-2xl font-extrabold text-white font-heading">87%</div>
          <span className="text-[10px] text-emerald-400 font-mono">+12.4% this week</span>
        </motion.div>

        {/* Metric 2 */}
        <motion.div
          whileHover={{ y: -4 }}
          className="p-4 rounded-2xl bg-white/4 border border-white/8 space-y-1 shadow-lg"
        >
          <div className="flex justify-between items-center text-[11px] font-extrabold text-slate-400">
            <span>Dream Target</span>
            <Target className="w-3.5 h-3.5 text-[#8B5CF6]" />
          </div>
          <div className="text-xl font-extrabold text-white font-heading truncate">Google SDE</div>
          <span className="text-[10px] text-[#38BDF8] font-mono">74% Match</span>
        </motion.div>

        {/* Metric 3 */}
        <motion.div
          whileHover={{ y: -4 }}
          className="p-4 rounded-2xl bg-white/4 border border-white/8 space-y-1 shadow-lg"
        >
          <div className="flex justify-between items-center text-[11px] font-extrabold text-slate-400">
            <span>Current Readiness</span>
            <ShieldCheck className="w-3.5 h-3.5 text-[#22D3EE]" />
          </div>
          <div className="text-2xl font-extrabold text-white font-heading">{completionPercentage}%</div>
          <span className="text-[10px] text-slate-400 font-mono">Profile Verified</span>
        </motion.div>

        {/* Metric 4 */}
        <motion.div
          whileHover={{ y: -4 }}
          className="p-4 rounded-2xl bg-white/4 border border-white/8 space-y-1 shadow-lg"
        >
          <div className="flex justify-between items-center text-[11px] font-extrabold text-slate-400">
            <span>Offer Probability</span>
            <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
          </div>
          <div className="text-2xl font-extrabold text-emerald-400 font-heading">92.4%</div>
          <span className="text-[10px] text-emerald-400 font-mono">High Placement Tier</span>
        </motion.div>

        {/* Metric 5 */}
        <motion.div
          whileHover={{ y: -4 }}
          className="p-4 rounded-2xl bg-white/4 border border-white/8 space-y-1 shadow-lg col-span-2 sm:col-span-1"
        >
          <div className="flex justify-between items-center text-[11px] font-extrabold text-slate-400">
            <span>Today's Mission</span>
            <CheckSquare className="w-3.5 h-3.5 text-amber-400" />
          </div>
          <div className="text-xs font-extrabold text-white truncate">Redis Microservice</div>
          <span className="text-[10px] text-amber-400 font-mono">+5.2% Boost Task</span>
        </motion.div>

      </div>

    </div>
  );
}
