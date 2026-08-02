"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import {
  Sparkles,
  ArrowRight,
  Play,
  CheckCircle2,
  TrendingUp,
  Target,
  Bot,
  Brain,
  Zap,
  Activity,
  Award,
  Layers,
  FileCheck
} from "lucide-react";
import { HeroCanvas } from "./HeroCanvas";

export function HeroSection() {
  // Mouse 3D perspective tracking for floating dashboard
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const mouseXSpring = useSpring(x, { stiffness: 150, damping: 20 });
  const mouseYSpring = useSpring(y, { stiffness: 150, damping: 20 });

  const rotateX = useTransform(mouseYSpring, [-0.5, 0.5], ["12deg", "-12deg"]);
  const rotateY = useTransform(mouseXSpring, [-0.5, 0.5], ["-12deg", "12deg"]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const width = rect.width;
    const height = rect.height;
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    const xPct = mouseX / width - 0.5;
    const yPct = mouseY / height - 0.5;

    x.set(xPct);
    y.set(yPct);
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <section
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative min-h-screen pt-32 pb-24 flex flex-col justify-center items-center overflow-hidden mesh-bg-gradient"
    >
      {/* Dynamic Interactive Background Canvas */}
      <HeroCanvas />

      {/* Ambient Radial Spotlight */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[500px] bg-gradient-to-tr from-[#38BDF8]/20 via-[#8B5CF6]/15 to-[#22D3EE]/20 blur-[140px] pointer-events-none rounded-full" />
      <div className="absolute inset-0 noise-overlay pointer-events-none opacity-40" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 w-full text-center space-y-12">
        
        {/* Top Tagline Pill */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[#38BDF8]/30 bg-[#38BDF8]/10 text-xs font-bold text-[#38BDF8] backdrop-blur-xl shadow-[0_0_20px_rgba(56,189,248,0.2)]"
        >
          <Sparkles className="w-4 h-4 text-[#38BDF8] animate-pulse" />
          <span>The Next-Generation AI Career Operating System</span>
        </motion.div>

        {/* Headline */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.1 }}
          className="space-y-4 max-w-4xl mx-auto"
        >
          <h1 className="text-5xl sm:text-7xl lg:text-8xl font-extrabold tracking-tight text-white leading-[1.05] font-heading">
            Build Your Dream Career. <br />
            <span className="text-gradient-cyan">Powered By AI.</span>
          </h1>

          <p className="text-base sm:text-xl text-slate-400 font-medium max-w-2xl mx-auto leading-relaxed pt-2">
            One platform to analyze resumes, plan career growth, prepare for interviews, track readiness, and reach your dream company.
          </p>
        </motion.div>

        {/* Buttons (Apple Level Magnetic Hover & Glow) */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.25 }}
          className="flex flex-col sm:flex-row items-center justify-center gap-5 pt-2"
        >
          <Link href="/register" className="w-full sm:w-auto">
            <motion.button
              whileHover={{ scale: 1.05, boxShadow: "0 0 40px rgba(56,189,248,0.5)" }}
              whileTap={{ scale: 0.98 }}
              className="w-full sm:w-auto h-14 px-9 rounded-2xl bg-gradient-to-r from-[#38BDF8] via-[#0284C7] to-[#22D3EE] text-[#050816] font-extrabold text-base flex items-center justify-center gap-3 shadow-[0_10px_30px_rgba(56,189,248,0.35)] transition-all duration-300"
            >
              Start Your Journey
              <ArrowRight className="w-5 h-5" />
            </motion.button>
          </Link>

          <a href="#preview" className="w-full sm:w-auto">
            <motion.button
              whileHover={{ scale: 1.05, backgroundColor: "rgba(255, 255, 255, 0.08)" }}
              whileTap={{ scale: 0.98 }}
              className="w-full sm:w-auto h-14 px-8 rounded-2xl bg-white/5 border border-white/10 text-white font-bold text-base flex items-center justify-center gap-3 backdrop-blur-xl hover:border-white/20 transition-all duration-300"
            >
              <Play className="w-4 h-4 fill-white text-white" />
              Watch Demo
            </motion.button>
          </a>
        </motion.div>

        {/* CENTERPIECE: 3D Floating Career Intelligence Dashboard */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 40 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.35 }}
          style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
          className="relative max-w-5xl mx-auto pt-8 perspective-1000"
        >
          {/* Dashboard Frame Aura */}
          <div className="absolute -inset-4 rounded-3xl bg-gradient-to-r from-[#38BDF8]/30 via-[#8B5CF6]/30 to-[#22D3EE]/30 blur-3xl pointer-events-none opacity-70" />

          {/* Main Simulated Interactive Dashboard Surface */}
          <div className="relative rounded-2xl border border-white/10 bg-[#0B1120]/90 backdrop-blur-2xl p-6 sm:p-8 shadow-[0_30px_100px_rgba(0,0,0,0.9)] space-y-6 text-left">
            
            {/* Command Bar Header */}
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-3 h-3 rounded-full bg-rose-500/80" />
                <div className="w-3 h-3 rounded-full bg-amber-500/80" />
                <div className="w-3 h-3 rounded-full bg-emerald-500/80" />
                <span className="text-xs font-bold text-slate-400 ml-2 flex items-center gap-2">
                  <Bot className="w-4 h-4 text-[#38BDF8]" /> Pilot AI Engine • Active Session
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[10px] font-extrabold uppercase tracking-wider flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                  Readiness 87.4%
                </span>
              </div>
            </div>

            {/* Grid Layout of Floating Career Intelligence Modules */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
              
              {/* Layer 1: Career Health Index */}
              <motion.div
                whileHover={{ translateZ: 25 }}
                className="md:col-span-4 p-5 rounded-xl bg-white/4 border border-white/8 backdrop-blur-md space-y-3 shadow-lg"
              >
                <div className="flex justify-between items-center text-xs font-bold text-slate-400">
                  <span className="flex items-center gap-2"><Activity className="w-4 h-4 text-[#38BDF8]" /> Career Health Index</span>
                  <span className="text-[#10B981] font-mono">+12.4%</span>
                </div>
                <div className="flex items-end justify-between">
                  <div>
                    <div className="text-3xl font-extrabold text-white font-heading">87%</div>
                    <div className="text-[11px] text-slate-400 mt-1">Excellent readiness tier</div>
                  </div>
                  <div className="w-14 h-14 rounded-full border-4 border-[#38BDF8] border-t-transparent animate-spin flex items-center justify-center font-bold text-xs text-[#38BDF8]">
                    87%
                  </div>
                </div>
              </motion.div>

              {/* Layer 2: Dream Company Target */}
              <motion.div
                whileHover={{ translateZ: 25 }}
                className="md:col-span-4 p-5 rounded-xl bg-white/4 border border-white/8 backdrop-blur-md space-y-3 shadow-lg"
              >
                <div className="flex justify-between items-center text-xs font-bold text-slate-400">
                  <span className="flex items-center gap-2"><Target className="w-4 h-4 text-[#8B5CF6]" /> Dream Target Match</span>
                  <span className="text-[#38BDF8] font-mono">Google SDE-1</span>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-xs font-bold">
                    <span className="text-slate-300">Technical Gap Match</span>
                    <span className="text-[#8B5CF6]">84% Match</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-[#38BDF8] to-[#8B5CF6] rounded-full w-[84%]" />
                  </div>
                  <div className="text-[10px] text-slate-400 font-mono">Missing: System Design (Distributed Cache)</div>
                </div>
              </motion.div>

              {/* Layer 3: AI Interview Score */}
              <motion.div
                whileHover={{ translateZ: 25 }}
                className="md:col-span-4 p-5 rounded-xl bg-white/4 border border-white/8 backdrop-blur-md space-y-3 shadow-lg"
              >
                <div className="flex justify-between items-center text-xs font-bold text-slate-400">
                  <span className="flex items-center gap-2"><Brain className="w-4 h-4 text-[#22D3EE]" /> AI Interview Rating</span>
                  <span className="text-emerald-400 font-bold">Passed</span>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-3xl font-extrabold text-white font-heading">9.4<span className="text-xs text-slate-400">/10</span></div>
                  <div className="flex-1 space-y-1">
                    <div className="flex justify-between text-[10px] font-mono text-slate-300">
                      <span>DSA Logic</span>
                      <span className="text-[#22D3EE]">96%</span>
                    </div>
                    <div className="flex justify-between text-[10px] font-mono text-slate-300">
                      <span>Communication</span>
                      <span className="text-purple-400">92%</span>
                    </div>
                  </div>
                </div>
              </motion.div>

              {/* Layer 4: Live Proactive AI Insight */}
              <motion.div
                whileHover={{ translateZ: 30 }}
                className="md:col-span-12 p-4 rounded-xl bg-gradient-to-r from-[#38BDF8]/15 via-[#8B5CF6]/15 to-[#22D3EE]/15 border border-[#38BDF8]/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#38BDF8]/20 text-[#38BDF8] flex items-center justify-center shrink-0">
                    <Zap className="w-5 h-5 animate-bounce" />
                  </div>
                  <div>
                    <div className="text-xs font-extrabold text-white flex items-center gap-2">
                      High-Impact Recommendation <span className="px-2 py-0.5 rounded bg-[#38BDF8]/20 text-[#38BDF8] text-[9px]">AI ACTION</span>
                    </div>
                    <p className="text-xs text-slate-300 mt-0.5">
                      "Complete Next.js App Router Microservice project to boost Google match rate by <strong className="text-emerald-400">+5.2%</strong> this week."
                    </p>
                  </div>
                </div>
                <button className="px-4 py-2 rounded-xl bg-[#38BDF8] text-[#050816] text-xs font-extrabold shrink-0 hover:bg-[#38BDF8]/90 transition-colors">
                  Execute Task
                </button>
              </motion.div>

            </div>

          </div>
        </motion.div>

        {/* Social Proof Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.5 }}
          className="pt-12 space-y-4 border-t border-white/10 max-w-4xl mx-auto"
        >
          <p className="text-xs font-extrabold uppercase tracking-widest text-slate-400">
            Trusted by future engineers, developers, analysts, and dreamers at top global companies
          </p>

          <div className="flex flex-wrap justify-center items-center gap-8 sm:gap-12 opacity-60 grayscale hover:grayscale-0 transition-all duration-500 pt-2 text-xs font-extrabold text-slate-300">
            {["GOOGLE", "MICROSOFT", "AMAZON", "META", "APPLE", "ADOBE", "NETFLIX"].map((company, i) => (
              <span key={i} className="hover:text-[#38BDF8] transition-colors tracking-wider">
                {company}
              </span>
            ))}
          </div>
        </motion.div>

      </div>
    </section>
  );
}
