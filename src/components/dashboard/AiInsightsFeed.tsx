"use client";

import React from "react";
import { Sparkles, Clock, CheckCircle2, TrendingUp, Award, Zap } from "lucide-react";

export function AiInsightsFeed() {
  const events = [
    { title: "Placement Readiness Boosted", detail: "Readiness score increased by +4.2% following ATS resume parse update.", time: "10 minutes ago", icon: TrendingUp, color: "text-[#38BDF8]" },
    { title: "React Milestone Verified", detail: "Next.js App Router & Server Components milestone completed in skill tree.", time: "1 hour ago", icon: CheckCircle2, color: "text-emerald-400" },
    { title: "Google Target Match Improved", detail: "Google SDE readiness improved to 84% after DSA Graph practice.", time: "3 hours ago", icon: Sparkles, color: "text-purple-400" },
    { title: "Interview Score Logged", detail: "Scored 9.4/10 in Technical SDE mock session (VERBAL & DSA logic).", time: "5 hours ago", icon: Zap, color: "text-amber-400" },
  ];

  return (
    <div className="rounded-3xl border border-white/10 bg-[#0B1120] p-6 sm:p-8 shadow-[0_20px_80px_rgba(0,0,0,0.8)] backdrop-blur-2xl space-y-6">
      
      <div className="flex items-center justify-between border-b border-white/10 pb-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-widest text-[#38BDF8] font-mono">
            <Sparkles className="w-4 h-4" /> SECTION 07 • AI INSIGHTS FEED
          </div>
          <h3 className="text-xl font-extrabold text-white font-heading mt-1">
            Real-Time Operating System Activity Log
          </h3>
        </div>
        <span className="text-xs font-mono text-slate-400">Live Timeline</span>
      </div>

      <div className="space-y-4">
        {events.map((e, idx) => {
          const Icon = e.icon;
          return (
            <div key={idx} className="flex items-start gap-4 p-4 rounded-2xl bg-white/3 border border-white/6 text-xs transition-all hover:bg-white/6">
              <div className="w-8 h-8 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center shrink-0 mt-0.5">
                <Icon className={`w-4 h-4 ${e.color}`} />
              </div>
              <div className="flex-1 space-y-0.5">
                <div className="flex items-center justify-between">
                  <span className="font-extrabold text-white text-sm">{e.title}</span>
                  <span className="text-[10px] text-slate-500 font-mono flex items-center gap-1">
                    <Clock className="w-3 h-3" /> {e.time}
                  </span>
                </div>
                <p className="text-slate-300 font-medium">{e.detail}</p>
              </div>
            </div>
          );
        })}
      </div>

    </div>
  );
}
