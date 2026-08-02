"use client";

import React from "react";
import { motion } from "framer-motion";
import { Target, Clock, ArrowUpRight, Building2, Sparkles } from "lucide-react";
import { safeNumeric, safeStrokeDashoffset } from "@/lib/utils";

interface DreamCompanyCommandProps {
  currentMatch?: number;
  targetBenchmark?: number;
  estimatedEtaDays?: number;
}

export function DreamCompanyCommand({
  currentMatch = 74,
  targetBenchmark = 90,
  estimatedEtaDays = 48
}: DreamCompanyCommandProps) {
  const matchPct = safeNumeric(currentMatch, 74);
  const gapPct = Math.max(0, safeNumeric(targetBenchmark, 90) - matchPct);

  // Safe SVG strokeDashoffset calculation for r=52 (circumference 2*PI*52 ≈ 326.726)
  const strokeOffset = safeStrokeDashoffset(matchPct, 52, 100, 74);

  return (
    <div className="rounded-3xl border border-white/10 bg-[#0B1120] p-6 sm:p-8 shadow-[0_20px_80px_rgba(0,0,0,0.8)] backdrop-blur-2xl space-y-6">
      
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-widest text-[#8B5CF6] font-mono">
            <Target className="w-4 h-4" /> SECTION 04 • DREAM COMPANY COMMAND CENTER
          </div>
          <h3 className="text-2xl font-extrabold text-white font-heading mt-1">
            Google SDE-1 Hiring Benchmark
          </h3>
        </div>

        <span className="px-3.5 py-1.5 rounded-full bg-[#8B5CF6]/20 border border-[#8B5CF6]/30 text-[#8B5CF6] text-xs font-extrabold font-mono self-start sm:self-auto">
          Tier 1 Target Active
        </span>
      </div>

      {/* Grid Display */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
        
        {/* Left: Circular Progress SVG */}
        <div className="md:col-span-4 flex flex-col items-center justify-center p-6 rounded-2xl bg-white/3 border border-white/8 space-y-3 text-center">
          <div className="relative w-32 h-32 flex items-center justify-center">
            <svg className="w-full h-full transform -rotate-90">
              <circle
                cx="64"
                cy="64"
                r="52"
                stroke="currentColor"
                strokeWidth="10"
                className="text-white/10"
                fill="transparent"
              />
              <circle
                cx="64"
                cy="64"
                r="52"
                stroke="url(#gradient-company)"
                strokeWidth="10"
                strokeDasharray={2 * Math.PI * 52}
                strokeDashoffset={strokeOffset}
                strokeLinecap="round"
                className="transition-all duration-1000 ease-out"
                fill="transparent"
              />
              <defs>
                <linearGradient id="gradient-company" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#38BDF8" />
                  <stop offset="100%" stopColor="#8B5CF6" />
                </linearGradient>
              </defs>
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="text-3xl font-extrabold text-white font-heading">{matchPct}%</span>
              <span className="text-[10px] text-slate-400 font-mono">Current Match</span>
            </div>
          </div>
          <span className="text-xs font-bold text-slate-300">Target Benchmark: {targetBenchmark}%</span>
        </div>

        {/* Right: Metrics & Trend Graph */}
        <div className="md:col-span-8 space-y-4">
          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="p-3.5 rounded-xl bg-white/4 border border-white/8 space-y-1">
              <span className="text-[10px] text-slate-400 font-mono block">REMAINING GAP</span>
              <span className="text-xl font-extrabold text-amber-400 font-heading">{gapPct}%</span>
            </div>
            <div className="p-3.5 rounded-xl bg-white/4 border border-white/8 space-y-1">
              <span className="text-[10px] text-slate-400 font-mono block">ESTIMATED ETA</span>
              <span className="text-xl font-extrabold text-white font-heading">{estimatedEtaDays} Days</span>
            </div>
            <div className="p-3.5 rounded-xl bg-white/4 border border-white/8 space-y-1">
              <span className="text-[10px] text-slate-400 font-mono block">SELECTION PROB.</span>
              <span className="text-xl font-extrabold text-emerald-400 font-heading">94%</span>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-white/4 border border-white/8 space-y-2">
            <div className="flex justify-between items-center text-xs font-bold text-slate-300">
              <span>Readiness Progression Curve (30-Day Velocity)</span>
              <span className="text-emerald-400 font-mono">+8.4% MoM</span>
            </div>
            {/* SVG Sparkline */}
            <div className="h-14 w-full">
              <svg className="w-full h-full" viewBox="0 0 300 50">
                <path
                  d="M 0 40 Q 50 35, 100 25 T 200 15 T 300 5"
                  fill="none"
                  stroke="#38BDF8"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
                <circle cx="300" cy="5" r="4" fill="#38BDF8" className="animate-ping" />
              </svg>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
}
