"use client";

import React, { useState, useEffect } from "react";
import { Bot, Sparkles } from "lucide-react";

export function DashboardSkeletonLoader() {
  const loadingMessages = [
    "Analyzing Career Growth...",
    "Updating Placement Forecast...",
    "Calculating Readiness Index...",
    "Generating AI Insights & Milestones..."
  ];

  const [msgIdx, setMsgIdx] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setMsgIdx((prev) => (prev + 1) % loadingMessages.length);
    }, 1200);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="min-h-[500px] flex flex-col items-center justify-center p-12 space-y-6 text-center">
      <div className="relative">
        <div className="w-16 h-16 rounded-3xl bg-[#38BDF8]/20 border border-[#38BDF8]/40 flex items-center justify-center text-[#38BDF8] shadow-[0_0_30px_rgba(56,189,248,0.4)] animate-pulse">
          <Bot className="w-8 h-8" />
        </div>
      </div>

      <div className="space-y-2">
        <div className="text-base font-extrabold text-white font-mono flex items-center justify-center gap-2">
          <Sparkles className="w-4 h-4 text-[#38BDF8] animate-spin" />
          <span>{loadingMessages[msgIdx]}</span>
        </div>
        <p className="text-xs text-slate-500 font-mono">
          Connecting to PILOT AI Neural Matrix v2.4
        </p>
      </div>

      {/* Skeleton Pulse Blocks */}
      <div className="w-full max-w-2xl space-y-4 pt-4 opacity-40">
        <div className="h-28 rounded-2xl bg-white/5 animate-pulse" />
        <div className="grid grid-cols-3 gap-4">
          <div className="h-20 rounded-xl bg-white/5 animate-pulse" />
          <div className="h-20 rounded-xl bg-white/5 animate-pulse" />
          <div className="h-20 rounded-xl bg-white/5 animate-pulse" />
        </div>
      </div>
    </div>
  );
}
