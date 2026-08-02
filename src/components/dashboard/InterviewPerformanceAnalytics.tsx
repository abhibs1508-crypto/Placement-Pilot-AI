"use client";

import React from "react";
import { MessageSquare, Brain, Volume2, TrendingUp, Sparkles } from "lucide-react";

export function InterviewPerformanceAnalytics() {
  return (
    <div className="rounded-3xl border border-white/10 bg-[#0B1120] p-6 sm:p-8 shadow-[0_20px_80px_rgba(0,0,0,0.8)] backdrop-blur-2xl space-y-6">
      
      <div className="flex items-center justify-between border-b border-white/10 pb-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-widest text-[#22D3EE] font-mono">
            <MessageSquare className="w-4 h-4" /> SECTION 08 • INTERVIEW PERFORMANCE ANALYTICS
          </div>
          <h3 className="text-xl font-extrabold text-white font-heading mt-1">
            Multilingual Vocal & Logic Audit Metrics
          </h3>
        </div>
        <span className="px-3 py-1 rounded-full bg-[#22D3EE]/20 text-[#22D3EE] text-xs font-extrabold font-mono">
          Overall Score 9.4/10
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 text-center">
        <div className="p-4 rounded-2xl bg-white/4 border border-white/8 space-y-1">
          <span className="text-[10px] text-slate-400 font-mono block uppercase">CONFIDENCE</span>
          <span className="text-2xl font-extrabold text-[#38BDF8] font-heading">94%</span>
        </div>

        <div className="p-4 rounded-2xl bg-white/4 border border-white/8 space-y-1">
          <span className="text-[10px] text-slate-400 font-mono block uppercase">COMMUNICATION</span>
          <span className="text-2xl font-extrabold text-purple-400 font-heading">90%</span>
        </div>

        <div className="p-4 rounded-2xl bg-white/4 border border-white/8 space-y-1">
          <span className="text-[10px] text-slate-400 font-mono block uppercase">TECH ACCURACY</span>
          <span className="text-2xl font-extrabold text-emerald-400 font-heading">96%</span>
        </div>

        <div className="p-4 rounded-2xl bg-white/4 border border-white/8 space-y-1">
          <span className="text-[10px] text-slate-400 font-mono block uppercase">GROWTH TREND</span>
          <span className="text-2xl font-extrabold text-amber-400 font-heading">+12%</span>
        </div>
      </div>

    </div>
  );
}
