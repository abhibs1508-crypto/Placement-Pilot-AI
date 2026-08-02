"use client";

import React from "react";
import { motion } from "framer-motion";
import { Sparkles, Mic, Volume2, MessageSquare, Brain, CheckCircle2 } from "lucide-react";

export function AIInterviewExperienceSection() {
  return (
    <section id="interview" className="py-32 relative bg-[#050816] overflow-hidden">
      
      {/* Glow */}
      <div className="absolute top-1/2 left-1/3 w-[600px] h-[500px] bg-[#38BDF8]/10 blur-[180px] pointer-events-none rounded-full" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-16">
        
        {/* Header */}
        <div className="text-center space-y-4 max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full border border-[#38BDF8]/30 bg-[#38BDF8]/10 text-xs font-extrabold text-[#38BDF8]">
            <Sparkles className="w-3.5 h-3.5" /> SECTION 08 • AI MOCK INTERVIEW COPILOT
          </div>
          <h2 className="text-4xl sm:text-6xl font-extrabold text-white tracking-tight font-heading">
            Multilingual Voice & Text <br />
            <span className="text-gradient-cyan">Interview Studio.</span>
          </h2>
          <p className="text-slate-400 text-base sm:text-lg font-medium">
            Practice live technical interviews in 11 languages with real-time vocal feedback & transcript auditing.
          </p>
        </div>

        {/* Studio Viewport */}
        <div className="max-w-4xl mx-auto rounded-3xl border border-white/10 bg-[#0B1120] p-8 sm:p-10 shadow-[0_30px_100px_rgba(0,0,0,0.8)] space-y-8 backdrop-blur-2xl">
          
          <div className="flex items-center justify-between border-b border-white/10 pb-4">
            <div className="flex items-center gap-3">
              <div className="w-3 h-3 rounded-full bg-emerald-400 animate-ping" />
              <span className="text-xs font-extrabold text-white font-mono flex items-center gap-2">
                <Mic className="w-4 h-4 text-[#38BDF8]" /> Active Voice Mock Session • Technical SDE Round
              </span>
            </div>
            <span className="px-3 py-1 rounded-full bg-[#38BDF8]/20 text-[#38BDF8] text-[10px] font-extrabold uppercase tracking-wider">
              11 Languages Supported
            </span>
          </div>

          {/* Voice Waveform Animated UI */}
          <div className="p-6 rounded-2xl bg-white/4 border border-white/8 flex flex-col items-center justify-center space-y-4 text-center">
            <div className="flex items-center gap-2">
              <Volume2 className="w-5 h-5 text-[#38BDF8] animate-bounce" />
              <span className="text-xs font-extrabold text-white uppercase tracking-widest">
                AI Interviewer Vocal Feed
              </span>
            </div>

            {/* Dynamic Waveform Bars */}
            <div className="flex items-center gap-2 h-12">
              {[30, 65, 40, 95, 80, 50, 90, 70, 45, 85, 60, 100, 75, 40, 90, 55, 30].map((h, i) => (
                <div
                  key={i}
                  className="w-1.5 bg-gradient-to-t from-[#38BDF8] to-[#8B5CF6] rounded-full animate-pulse"
                  style={{ height: `${h}%`, animationDelay: `${i * 0.08}s` }}
                />
              ))}
            </div>
          </div>

          {/* Live Transcript Stream */}
          <div className="space-y-3">
            <div className="p-4 rounded-xl bg-white/4 border border-white/8 space-y-1 text-xs">
              <div className="font-extrabold text-[#38BDF8] uppercase tracking-wider flex items-center gap-2">
                <Brain className="w-3.5 h-3.5" /> AI Interviewer Question:
              </div>
              <p className="text-white font-medium text-sm">
                "Explain the time complexity of building a heap from an array of N elements, and contrast it with N repeated insertions."
              </p>
            </div>

            <div className="p-4 rounded-xl bg-[#38BDF8]/10 border border-[#38BDF8]/30 space-y-1 text-xs">
              <div className="font-extrabold text-emerald-400 uppercase tracking-wider flex items-center justify-between">
                <span>Candidate Response (Live Vocal Stream):</span>
                <span className="text-[10px] font-mono text-slate-300">Confidence: 96%</span>
              </div>
              <p className="text-slate-100 font-mono">
                "Building a heap directly using Floyd's algorithm takes O(N) linear time, whereas N repeated insertions take O(N log N) time..."
              </p>
            </div>
          </div>

          {/* Live Score Audit Gauges */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
            <div className="p-4 rounded-xl bg-white/4 border border-white/8 text-center space-y-1">
              <span className="text-[10px] font-extrabold uppercase text-slate-400">Technical Accuracy</span>
              <div className="text-xl font-extrabold text-emerald-400 font-heading">94%</div>
            </div>

            <div className="p-4 rounded-xl bg-white/4 border border-white/8 text-center space-y-1">
              <span className="text-[10px] font-extrabold uppercase text-slate-400">Vocal Fluency</span>
              <div className="text-xl font-extrabold text-[#38BDF8] font-heading">92%</div>
            </div>

            <div className="p-4 rounded-xl bg-white/4 border border-white/8 text-center space-y-1">
              <span className="text-[10px] font-extrabold uppercase text-slate-400">DSA Logic Clarity</span>
              <div className="text-xl font-extrabold text-purple-400 font-heading">96%</div>
            </div>
          </div>

        </div>

      </div>
    </section>
  );
}
