"use client";

import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Bot, Sparkles, AlertTriangle, Zap, Target, ArrowRight } from "lucide-react";

export function AiAgentPanel() {
  const briefingText = "Good morning! I audited your resume and DSA interview logs. Your Google SDE match score increased to 84%. To reach 95%+ selection probability before day 45, complete the Distributed Redis Caching project.";
  const [displayedText, setDisplayedText] = useState("");

  useEffect(() => {
    let i = 0;
    const timer = setInterval(() => {
      if (i < briefingText.length) {
        setDisplayedText((prev) => prev + briefingText.charAt(i));
        i++;
      } else {
        clearInterval(timer);
      }
    }, 20);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="relative rounded-3xl border border-[#38BDF8]/40 bg-[#0B1120] p-6 sm:p-8 shadow-[0_20px_80px_rgba(56,189,248,0.2)] overflow-hidden backdrop-blur-2xl space-y-6">
      
      {/* Glow Aura */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-[#38BDF8]/15 blur-3xl pointer-events-none" />

      {/* Card Top Command Header */}
      <div className="flex items-center justify-between border-b border-white/10 pb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-[#38BDF8]/20 text-[#38BDF8] border border-[#38BDF8]/30 flex items-center justify-center font-extrabold shadow-[0_0_20px_rgba(56,189,248,0.3)]">
            <Bot className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <div className="text-sm font-extrabold text-white flex items-center gap-2 font-heading">
              PILOT AI CAREER COPILOT <span className="px-2 py-0.5 rounded bg-[#38BDF8]/20 text-[#38BDF8] text-[9px] font-mono">v2.4 NEURAL ENGINE</span>
            </div>
            <div className="text-[11px] text-slate-400 font-mono flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
              Proactive Mentorship Active
            </div>
          </div>
        </div>

        <button className="px-3.5 py-1.5 rounded-xl bg-white/5 border border-white/10 text-xs font-extrabold text-slate-300 hover:text-white hover:bg-white/10 transition-colors hidden sm:flex items-center gap-1.5">
          Ask Agent <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Live Animated Typewriter Morning Briefing */}
      <div className="p-5 rounded-2xl bg-white/4 border border-white/8 space-y-2 font-mono text-xs text-slate-200 leading-relaxed min-h-[80px]">
        <div className="flex items-center gap-2 text-[#38BDF8] font-bold">
          <Sparkles className="w-4 h-4" /> MORNING BRIEFING LOG:
        </div>
        <p>"{displayedText}"<span className="animate-ping inline-block w-1.5 h-3 bg-[#38BDF8] ml-1" /></p>
      </div>

      {/* 4 Agent Status Breakdown Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Priority Task */}
        <div className="p-4 rounded-2xl bg-white/4 border border-white/8 space-y-1.5">
          <div className="text-[10px] font-extrabold uppercase tracking-widest text-[#38BDF8] flex items-center gap-1.5 font-mono">
            <Zap className="w-3.5 h-3.5" /> TODAY'S PRIORITY
          </div>
          <div className="text-xs font-extrabold text-white leading-snug">
            3 Graph Algorithmic Questions
          </div>
          <p className="text-[10px] text-slate-400 font-mono">BFS/DFS Traversal Mastery</p>
        </div>

        {/* Potential Growth */}
        <div className="p-4 rounded-2xl bg-white/4 border border-white/8 space-y-1.5">
          <div className="text-[10px] font-extrabold uppercase tracking-widest text-emerald-400 flex items-center gap-1.5 font-mono">
            <Sparkles className="w-3.5 h-3.5" /> POTENTIAL GROWTH
          </div>
          <div className="text-xs font-extrabold text-emerald-400 font-heading">
            +5.2% Readiness Boost
          </div>
          <p className="text-[10px] text-slate-400 font-mono">Upon project deployment</p>
        </div>

        {/* Dream Company Progress */}
        <div className="p-4 rounded-2xl bg-white/4 border border-white/8 space-y-1.5">
          <div className="text-[10px] font-extrabold uppercase tracking-widest text-[#8B5CF6] flex items-center gap-1.5 font-mono">
            <Target className="w-3.5 h-3.5" /> TARGET MATCH
          </div>
          <div className="text-xs font-extrabold text-white">
            Google: 74% → 84%
          </div>
          <p className="text-[10px] text-slate-400 font-mono">48 Days to Ready</p>
        </div>

        {/* Risk Alert */}
        <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 space-y-1.5">
          <div className="text-[10px] font-extrabold uppercase tracking-widest text-amber-400 flex items-center gap-1.5 font-mono">
            <AlertTriangle className="w-3.5 h-3.5" /> RISK ALERT
          </div>
          <div className="text-xs font-extrabold text-amber-300 leading-snug">
            Distributed Caching Gap
          </div>
          <p className="text-[10px] text-amber-400/80 font-mono">Action required before Day 45</p>
        </div>

      </div>
      
    </div>
  );
}
