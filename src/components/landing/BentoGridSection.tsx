"use client";

import React from "react";
import { motion } from "framer-motion";
import {
  FileText,
  MapPin,
  MessageSquare,
  Building2,
  Bot,
  Target,
  TrendingUp,
  Sparkles,
  CheckCircle2,
  Zap,
  ShieldCheck,
  Code
} from "lucide-react";

export function BentoGridSection() {
  return (
    <section id="features" className="py-32 relative bg-[#050816] overflow-hidden">
      
      {/* Background radial glow */}
      <div className="absolute top-1/3 right-1/4 w-[600px] h-[600px] bg-[#38BDF8]/10 blur-[180px] pointer-events-none rounded-full" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-16">
        
        {/* Section Header */}
        <div className="text-center space-y-4 max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full border border-[#38BDF8]/30 bg-[#38BDF8]/10 text-xs font-extrabold text-[#38BDF8]">
            <Sparkles className="w-3.5 h-3.5" /> SECTION 03 • BENTO FEATURE ENGINE
          </div>
          <h2 className="text-4xl sm:text-6xl font-extrabold text-white tracking-tight font-heading">
            Architected Like A <br />
            <span className="text-gradient-cyan">Next-Gen Career Engine.</span>
          </h2>
          <p className="text-slate-400 text-base sm:text-lg font-medium">
            Seven deep AI subsystems working in unison to maximize your placement readiness.
          </p>
        </div>

        {/* Bento Grid Container */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
          
          {/* Bento Item 1: Resume Intelligence (Large Visual Feature - Col 8) */}
          <motion.div
            whileHover={{ y: -6 }}
            className="md:col-span-8 rounded-3xl border border-white/10 bg-[#0B1120] p-8 sm:p-10 relative overflow-hidden group shadow-[0_20px_50px_rgba(0,0,0,0.6)]"
          >
            <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-br from-[#38BDF8]/20 to-transparent blur-3xl group-hover:scale-125 transition-transform duration-700 pointer-events-none" />

            <div className="relative z-10 space-y-6">
              <div className="w-12 h-12 rounded-2xl bg-[#38BDF8]/20 text-[#38BDF8] border border-[#38BDF8]/30 flex items-center justify-center">
                <FileText className="w-6 h-6" />
              </div>

              <div className="space-y-2">
                <h3 className="text-2xl sm:text-3xl font-extrabold text-white font-heading">
                  Resume Intelligence Engine
                </h3>
                <p className="text-sm text-slate-400 font-medium max-w-xl">
                  Deep neural ATS extraction, formatting audit, action bullet enhancer, and recruiter readability scoring.
                </p>
              </div>

              {/* Interactive Visual Simulation */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4">
                <div className="p-4 rounded-xl bg-white/4 border border-white/8 space-y-2">
                  <div className="text-[10px] font-extrabold uppercase text-slate-400 flex items-center justify-between">
                    <span>BEFORE AI AUDIT</span>
                    <span className="text-rose-400">ATS Score: 52%</span>
                  </div>
                  <p className="text-xs text-slate-400 line-through font-mono">
                    "Worked on React web application and fixed bugs."
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-[#38BDF8]/10 border border-[#38BDF8]/30 space-y-2">
                  <div className="text-[10px] font-extrabold uppercase text-[#38BDF8] flex items-center justify-between">
                    <span>AFTER PILOT AI REWRITE</span>
                    <span className="text-emerald-400">ATS Score: 96%</span>
                  </div>
                  <p className="text-xs text-white font-mono font-medium">
                    "Architected modular React/Next.js frontend reducing FCP by 42% for 50k DAU."
                  </p>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Bento Item 2: AI Career Agent (Col 4) */}
          <motion.div
            whileHover={{ y: -6 }}
            className="md:col-span-4 rounded-3xl border border-white/10 bg-[#0B1120] p-8 relative overflow-hidden group shadow-[0_20px_50px_rgba(0,0,0,0.6)] flex flex-col justify-between"
          >
            <div className="absolute top-0 left-0 w-64 h-64 bg-[#8B5CF6]/20 blur-3xl group-hover:scale-125 transition-transform duration-700 pointer-events-none" />

            <div className="space-y-4 relative z-10">
              <div className="w-12 h-12 rounded-2xl bg-[#8B5CF6]/20 text-[#8B5CF6] border border-[#8B5CF6]/30 flex items-center justify-center">
                <Bot className="w-6 h-6" />
              </div>

              <div className="space-y-2">
                <h3 className="text-xl font-extrabold text-white font-heading">
                  AI Career Agent (Pilot AI)
                </h3>
                <p className="text-xs text-slate-400 font-medium">
                  24/7 proactive mentor with long-term memory, daily check-ins, and what-if career simulations.
                </p>
              </div>
            </div>

            <div className="pt-6 relative z-10">
              <div className="p-3.5 rounded-xl bg-white/4 border border-white/8 space-y-1 font-mono text-[11px]">
                <div className="flex items-center gap-2 text-[#38BDF8]">
                  <Zap className="w-3.5 h-3.5" /> Agent Log • 10:42 AM
                </div>
                <p className="text-slate-300">
                  "Evaluated candidate daily progress: System Design score increased to 82%."
                </p>
              </div>
            </div>
          </motion.div>

          {/* Bento Item 3: Skill Roadmaps (Col 4) */}
          <motion.div
            whileHover={{ y: -6 }}
            className="md:col-span-4 rounded-3xl border border-white/10 bg-[#0B1120] p-8 relative overflow-hidden group shadow-[0_20px_50px_rgba(0,0,0,0.6)] space-y-4"
          >
            <div className="w-12 h-12 rounded-2xl bg-[#22D3EE]/20 text-[#22D3EE] border border-[#22D3EE]/30 flex items-center justify-center">
              <MapPin className="w-6 h-6" />
            </div>

            <div className="space-y-2">
              <h3 className="text-xl font-extrabold text-white font-heading">
                Interactive Skill Roadmaps
              </h3>
              <p className="text-xs text-slate-400 font-medium">
                Personalized milestone trees inspired by roadmap.sh with dependency locks and skill unlocks.
              </p>
            </div>

            <div className="p-3 rounded-xl bg-white/4 border border-white/8 flex items-center justify-between text-xs font-bold text-slate-300">
              <span>Next Node: Distributed Cache</span>
              <span className="px-2 py-0.5 rounded bg-[#22D3EE]/20 text-[#22D3EE] text-[10px]">90% Done</span>
            </div>
          </motion.div>

          {/* Bento Item 4: Multilingual Voice Interview Copilot (Col 4) */}
          <motion.div
            whileHover={{ y: -6 }}
            className="md:col-span-4 rounded-3xl border border-white/10 bg-[#0B1120] p-8 relative overflow-hidden group shadow-[0_20px_50px_rgba(0,0,0,0.6)] space-y-4"
          >
            <div className="w-12 h-12 rounded-2xl bg-[#38BDF8]/20 text-[#38BDF8] border border-[#38BDF8]/30 flex items-center justify-center">
              <MessageSquare className="w-6 h-6" />
            </div>

            <div className="space-y-2">
              <h3 className="text-xl font-extrabold text-white font-heading">
                AI Interview Copilot
              </h3>
              <p className="text-xs text-slate-400 font-medium">
                Voice and text mock rounds in 11 languages with real-time vocal waveforms and logic auditing.
              </p>
            </div>

            <div className="flex items-center gap-1.5 pt-2">
              {[40, 75, 55, 90, 60, 85, 45, 95, 70, 50].map((h, i) => (
                <div key={i} className="flex-1 bg-[#38BDF8] rounded-full animate-pulse" style={{ height: `${h / 3}px` }} />
              ))}
            </div>
          </motion.div>

          {/* Bento Item 5: Dream Company Coach (Col 4) */}
          <motion.div
            whileHover={{ y: -6 }}
            className="md:col-span-4 rounded-3xl border border-white/10 bg-[#0B1120] p-8 relative overflow-hidden group shadow-[0_20px_50px_rgba(0,0,0,0.6)] space-y-4"
          >
            <div className="w-12 h-12 rounded-2xl bg-[#F59E0B]/20 text-[#F59E0B] border border-[#F59E0B]/30 flex items-center justify-center">
              <Building2 className="w-6 h-6" />
            </div>

            <div className="space-y-2">
              <h3 className="text-xl font-extrabold text-white font-heading">
                Dream Company Coach
              </h3>
              <p className="text-xs text-slate-400 font-medium">
                Target hiring standards for Google, Microsoft, Amazon, Meta, and Apple with exact topic matrices.
              </p>
            </div>

            <div className="p-3 rounded-xl bg-[#F59E0B]/10 border border-[#F59E0B]/30 flex justify-between items-center text-xs font-bold">
              <span className="text-white">Google SDE Match</span>
              <span className="text-[#F59E0B]">84% Target</span>
            </div>
          </motion.div>

        </div>

      </div>
    </section>
  );
}
