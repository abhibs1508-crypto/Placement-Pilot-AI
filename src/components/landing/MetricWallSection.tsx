"use client";

import React, { useState, useEffect, useRef } from "react";
import { motion, useInView } from "framer-motion";
import { Sparkles, Trophy, Users, FileCheck, MessageSquare } from "lucide-react";

interface CounterProps {
  end: number;
  suffix?: string;
  decimals?: number;
}

function Counter({ end, suffix = "", decimals = 0 }: CounterProps) {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLSpanElement | null>(null);
  const isInView = useInView(ref, { once: true });

  useEffect(() => {
    if (!isInView) return;
    let start = 0;
    const duration = 2000;
    const steps = 60;
    const stepTime = duration / steps;
    const increment = end / steps;

    const timer = setInterval(() => {
      start += increment;
      if (start >= end) {
        setCount(end);
        clearInterval(timer);
      } else {
        setCount(start);
      }
    }, stepTime);

    return () => clearInterval(timer);
  }, [isInView, end]);

  return (
    <span ref={ref} className="font-heading font-extrabold text-white tracking-tight">
      {decimals > 0 ? count.toFixed(decimals) : Math.floor(count)}
      {suffix}
    </span>
  );
}

export function MetricWallSection() {
  return (
    <section className="py-28 relative bg-[#050816] border-y border-white/10 overflow-hidden">
      
      {/* Background glow burst */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[400px] bg-gradient-to-r from-[#38BDF8]/10 via-[#8B5CF6]/15 to-[#22D3EE]/10 blur-[160px] pointer-events-none rounded-full" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-12">
        
        <div className="text-center space-y-3">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full border border-[#22D3EE]/30 bg-[#22D3EE]/10 text-xs font-extrabold text-[#22D3EE]">
            <Sparkles className="w-3.5 h-3.5" /> SECTION 04 • PROVEN IMPACT METRICS
          </div>
          <h2 className="text-3xl sm:text-5xl font-extrabold text-white font-heading">
            Quantifiable <span className="text-gradient-cyan">Career Acceleration.</span>
          </h2>
        </div>

        {/* 3D Metric Wall Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          
          {/* Stat 1 */}
          <motion.div
            whileHover={{ y: -8, scale: 1.02 }}
            className="p-8 rounded-3xl border border-white/10 bg-[#0B1120] backdrop-blur-2xl text-center space-y-3 shadow-[0_15px_40px_rgba(0,0,0,0.6)] group hover:border-[#38BDF8]/50 transition-all duration-300"
          >
            <div className="w-12 h-12 rounded-2xl bg-[#38BDF8]/20 text-[#38BDF8] border border-[#38BDF8]/30 flex items-center justify-center mx-auto group-hover:scale-110 transition-transform">
              <FileCheck className="w-6 h-6" />
            </div>
            <div className="text-4xl sm:text-5xl">
              <Counter end={50} suffix="K+" />
            </div>
            <p className="text-xs font-extrabold uppercase tracking-widest text-slate-400">
              Resume Analyses Conducted
            </p>
          </motion.div>

          {/* Stat 2 */}
          <motion.div
            whileHover={{ y: -8, scale: 1.02 }}
            className="p-8 rounded-3xl border border-white/10 bg-[#0B1120] backdrop-blur-2xl text-center space-y-3 shadow-[0_15px_40px_rgba(0,0,0,0.6)] group hover:border-[#8B5CF6]/50 transition-all duration-300"
          >
            <div className="w-12 h-12 rounded-2xl bg-[#8B5CF6]/20 text-[#8B5CF6] border border-[#8B5CF6]/30 flex items-center justify-center mx-auto group-hover:scale-110 transition-transform">
              <Sparkles className="w-6 h-6" />
            </div>
            <div className="text-4xl sm:text-5xl">
              <Counter end={15} suffix="K+" />
            </div>
            <p className="text-xs font-extrabold uppercase tracking-widest text-slate-400">
              Skill Roadmaps Generated
            </p>
          </motion.div>

          {/* Stat 3 */}
          <motion.div
            whileHover={{ y: -8, scale: 1.02 }}
            className="p-8 rounded-3xl border border-white/10 bg-[#0B1120] backdrop-blur-2xl text-center space-y-3 shadow-[0_15px_40px_rgba(0,0,0,0.6)] group hover:border-[#22D3EE]/50 transition-all duration-300"
          >
            <div className="w-12 h-12 rounded-2xl bg-[#22D3EE]/20 text-[#22D3EE] border border-[#22D3EE]/30 flex items-center justify-center mx-auto group-hover:scale-110 transition-transform">
              <MessageSquare className="w-6 h-6" />
            </div>
            <div className="text-4xl sm:text-5xl">
              <Counter end={100} suffix="K+" />
            </div>
            <p className="text-xs font-extrabold uppercase tracking-widest text-slate-400">
              Mock Interview Sessions
            </p>
          </motion.div>

          {/* Stat 4 */}
          <motion.div
            whileHover={{ y: -8, scale: 1.02 }}
            className="p-8 rounded-3xl border border-white/10 bg-[#0B1120] backdrop-blur-2xl text-center space-y-3 shadow-[0_15px_40px_rgba(0,0,0,0.6)] group hover:border-[#10B981]/50 transition-all duration-300"
          >
            <div className="w-12 h-12 rounded-2xl bg-[#10B981]/20 text-[#10B981] border border-[#10B981]/30 flex items-center justify-center mx-auto group-hover:scale-110 transition-transform">
              <Trophy className="w-6 h-6" />
            </div>
            <div className="text-4xl sm:text-5xl text-[#10B981]">
              <Counter end={98.4} suffix="%" decimals={1} />
            </div>
            <p className="text-xs font-extrabold uppercase tracking-widest text-slate-400">
              User Placement Success Rate
            </p>
          </motion.div>

        </div>

      </div>
    </section>
  );
}
