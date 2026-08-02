"use client";

import React from "react";
import { motion } from "framer-motion";
import { TrendingUp, DollarSign, Award, Activity, Sparkles } from "lucide-react";

export function PlacementForecastSection() {
  return (
    <div className="rounded-3xl border border-white/10 bg-[#0B1120] p-6 sm:p-8 shadow-[0_20px_80px_rgba(0,0,0,0.8)] backdrop-blur-2xl space-y-6">
      
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-widest text-[#10B981] font-mono">
            <TrendingUp className="w-4 h-4" /> SECTION 06 • PLACEMENT PROBABILITY & SALARY FORECAST
          </div>
          <h3 className="text-xl font-extrabold text-white font-heading mt-1">
            Predictive Career Projection Model
          </h3>
        </div>
        <span className="px-3 py-1 rounded-full bg-[#10B981]/20 text-[#10B981] text-xs font-extrabold font-mono">
          98.4% Confidence Index
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 text-center">
        <div className="p-4 rounded-2xl bg-white/4 border border-white/8 space-y-1">
          <span className="text-[10px] text-slate-400 font-mono block uppercase">PLACEMENT CHANCE</span>
          <span className="text-2xl font-extrabold text-emerald-400 font-heading">92.4%</span>
        </div>

        <div className="p-4 rounded-2xl bg-white/4 border border-white/8 space-y-1">
          <span className="text-[10px] text-slate-400 font-mono block uppercase">SALARY FORECAST</span>
          <span className="text-2xl font-extrabold text-[#38BDF8] font-heading">$142,000</span>
        </div>

        <div className="p-4 rounded-2xl bg-white/4 border border-white/8 space-y-1">
          <span className="text-[10px] text-slate-400 font-mono block uppercase">FORECAST GROWTH</span>
          <span className="text-2xl font-extrabold text-purple-400 font-heading">+14.2%</span>
        </div>

        <div className="p-4 rounded-2xl bg-white/4 border border-white/8 space-y-1">
          <span className="text-[10px] text-slate-400 font-mono block uppercase">COMPANY MATCHES</span>
          <span className="text-2xl font-extrabold text-white font-heading">14 Companies</span>
        </div>
      </div>

      {/* SVG Area Chart Visualization */}
      <div className="p-5 rounded-2xl bg-white/4 border border-white/8 space-y-3">
        <div className="flex justify-between items-center text-xs font-bold text-slate-300">
          <span>Readiness & Salary Trajectory (6-Month Projection)</span>
          <span className="text-emerald-400 font-mono">Tier 1 Target Curve</span>
        </div>

        <div className="h-32 w-full relative">
          <svg className="w-full h-full" viewBox="0 0 500 100" preserveAspectRatio="none">
            <defs>
              <linearGradient id="area-gradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#10B981" stopOpacity="0.3" />
                <stop offset="100%" stopColor="#10B981" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path
              d="M 0 80 Q 100 60, 200 45 T 400 20 T 500 5 L 500 100 L 0 100 Z"
              fill="url(#area-gradient)"
            />
            <path
              d="M 0 80 Q 100 60, 200 45 T 400 20 T 500 5"
              fill="none"
              stroke="#10B981"
              strokeWidth="3"
            />
          </svg>
        </div>
      </div>

    </div>
  );
}
