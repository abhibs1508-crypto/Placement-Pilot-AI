"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Activity,
  Bot,
  Target,
  TrendingUp,
  Brain,
  Layers,
  Sparkles,
  CheckCircle2,
  Send,
  User
} from "lucide-react";

export function LiveProductPreviewSection() {
  const [activeTab, setActiveTab] = useState<"overview" | "companies" | "interview">("overview");

  const [messages, setMessages] = useState([
    { role: "assistant", text: "Hello! I am Pilot AI. I audited your resume and DSA performance. Your Google SDE match score is currently 84%. Would you like me to generate a 3-step gap closure plan?" },
  ]);

  const [input, setInput] = useState("");

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    const userMsg = input;
    setMessages((prev) => [...prev, { role: "user", text: userMsg }]);
    setInput("");

    setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: `Analyzing "${userMsg}" against Google Tier 1 hiring guidelines... Recommendation: Practice 3 medium Graph problems on LeetCode and deploy a Redis distributed cache project.`
        }
      ]);
    }, 800);
  };

  return (
    <section id="preview" className="py-32 relative bg-[#050816] overflow-hidden">
      
      {/* Background glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[500px] bg-[#38BDF8]/10 blur-[180px] pointer-events-none rounded-full" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-12">
        
        {/* Section Header */}
        <div className="text-center space-y-4 max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full border border-[#8B5CF6]/30 bg-[#8B5CF6]/10 text-xs font-extrabold text-[#8B5CF6]">
            <Sparkles className="w-3.5 h-3.5" /> SECTION 05 • LIVE SOFTWARE SIMULATION
          </div>
          <h2 className="text-4xl sm:text-6xl font-extrabold text-white tracking-tight font-heading">
            Live Software. <br />
            <span className="text-gradient-purple">Not Static Screenshots.</span>
          </h2>
          <p className="text-slate-400 text-base sm:text-lg font-medium">
            Interact with the actual Pilot AI Operating System interface below.
          </p>
        </div>

        {/* Live Interactive Software Window Container */}
        <div className="max-w-5xl mx-auto rounded-3xl border border-white/10 bg-[#0B1120] shadow-[0_30px_100px_rgba(0,0,0,0.9)] overflow-hidden backdrop-blur-2xl">
          
          {/* Top Window Bar & Tab Controls */}
          <div className="bg-white/5 border-b border-white/10 px-6 py-4 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="flex gap-2">
                <div className="w-3 h-3 rounded-full bg-rose-500/80" />
                <div className="w-3 h-3 rounded-full bg-amber-500/80" />
                <div className="w-3 h-3 rounded-full bg-emerald-500/80" />
              </div>
              <span className="text-xs font-extrabold text-slate-300 font-mono flex items-center gap-2 ml-2">
                <Bot className="w-4 h-4 text-[#38BDF8]" /> app.placementpilot.ai/dashboard
              </span>
            </div>

            {/* Tab Selector */}
            <div className="flex items-center gap-2 bg-white/5 p-1 rounded-xl border border-white/10 text-xs font-bold">
              <button
                onClick={() => setActiveTab("overview")}
                className={`px-3 py-1.5 rounded-lg transition-all ${
                  activeTab === "overview" ? "bg-[#38BDF8] text-[#050816]" : "text-slate-400 hover:text-white"
                }`}
              >
                Health Overview
              </button>
              <button
                onClick={() => setActiveTab("companies")}
                className={`px-3 py-1.5 rounded-lg transition-all ${
                  activeTab === "companies" ? "bg-[#38BDF8] text-[#050816]" : "text-slate-400 hover:text-white"
                }`}
              >
                Dream Companies
              </button>
              <button
                onClick={() => setActiveTab("interview")}
                className={`px-3 py-1.5 rounded-lg transition-all ${
                  activeTab === "interview" ? "bg-[#38BDF8] text-[#050816]" : "text-slate-400 hover:text-white"
                }`}
              >
                Pilot AI Assistant
              </button>
            </div>
          </div>

          {/* Window Body Content */}
          <div className="p-6 sm:p-8 min-h-[420px]">
            <AnimatePresence mode="wait">
              {activeTab === "overview" && (
                <motion.div
                  key="overview"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="space-y-6"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="p-5 rounded-2xl bg-white/4 border border-white/8 space-y-2">
                      <span className="text-xs font-bold text-slate-400 block">Overall Career Readiness</span>
                      <div className="text-3xl font-extrabold text-white font-heading">87.4%</div>
                      <div className="w-full h-1.5 rounded-full bg-white/10 overflow-hidden">
                        <div className="h-full bg-gradient-to-r from-[#38BDF8] to-[#22D3EE] w-[87.4%]" />
                      </div>
                    </div>

                    <div className="p-5 rounded-2xl bg-white/4 border border-white/8 space-y-2">
                      <span className="text-xs font-bold text-slate-400 block">Interview Pass Rate</span>
                      <div className="text-3xl font-extrabold text-emerald-400 font-heading">94.2%</div>
                      <span className="text-[10px] text-slate-400 font-mono">Based on 18 mock rounds</span>
                    </div>

                    <div className="p-5 rounded-2xl bg-white/4 border border-white/8 space-y-2">
                      <span className="text-xs font-bold text-slate-400 block">Estimated Offer Package</span>
                      <div className="text-3xl font-extrabold text-[#8B5CF6] font-heading">$142,000</div>
                      <span className="text-[10px] text-slate-400 font-mono">Top Tier SDE Projection</span>
                    </div>
                  </div>

                  <div className="p-5 rounded-2xl bg-white/4 border border-white/8 space-y-3">
                    <div className="flex justify-between items-center text-xs font-bold text-white">
                      <span>Placement Competency Radar</span>
                      <span className="text-[#38BDF8]">Live Audit</span>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                      <div className="p-3 rounded-xl bg-white/4 space-y-1">
                        <span className="text-slate-400 text-[10px] block">DSA & ALGORITHMS</span>
                        <span className="font-extrabold text-white">92% (Advanced)</span>
                      </div>
                      <div className="p-3 rounded-xl bg-white/4 space-y-1">
                        <span className="text-slate-400 text-[10px] block">SYSTEM DESIGN</span>
                        <span className="font-extrabold text-amber-400">78% (Intermediate)</span>
                      </div>
                      <div className="p-3 rounded-xl bg-white/4 space-y-1">
                        <span className="text-slate-400 text-[10px] block">RESUME ATS</span>
                        <span className="font-extrabold text-emerald-400">96% (Verified)</span>
                      </div>
                      <div className="p-3 rounded-xl bg-white/4 space-y-1">
                        <span className="text-slate-400 text-[10px] block">INTERVIEW VERBAL</span>
                        <span className="font-extrabold text-purple-400">90% (Fluent)</span>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              {activeTab === "companies" && (
                <motion.div
                  key="companies"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="space-y-4"
                >
                  {[
                    { name: "Google", role: "Software Engineer I", match: "84%", time: "60 Days", status: "Gap: Redis Caching" },
                    { name: "Microsoft", role: "Software Development Engineer", match: "91%", time: "30 Days", status: "Ready for Referral" },
                    { name: "Amazon", role: "SDE-1 Cloud Services", match: "78%", time: "90 Days", status: "Gap: Leadership Principles" },
                  ].map((item, idx) => (
                    <div key={idx} className="p-4 rounded-xl bg-white/4 border border-white/8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs">
                      <div>
                        <div className="font-extrabold text-white text-sm">{item.name} • {item.role}</div>
                        <div className="text-slate-400 font-mono">{item.status}</div>
                      </div>
                      <div className="flex items-center gap-4">
                        <span className="text-slate-300 font-bold">{item.time}</span>
                        <span className="px-3 py-1 rounded-full bg-[#38BDF8]/20 text-[#38BDF8] font-extrabold">
                          {item.match} Match
                        </span>
                      </div>
                    </div>
                  ))}
                </motion.div>
              )}

              {activeTab === "interview" && (
                <motion.div
                  key="interview"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="space-y-4 flex flex-col justify-between h-[360px]"
                >
                  {/* Messages Feed */}
                  <div className="space-y-3 overflow-y-auto max-h-[280px] pr-2">
                    {messages.map((m, idx) => (
                      <div
                        key={idx}
                        className={`flex gap-3 text-xs ${
                          m.role === "user" ? "justify-end" : "justify-start"
                        }`}
                      >
                        {m.role === "assistant" && (
                          <div className="w-7 h-7 rounded-lg bg-[#38BDF8]/20 text-[#38BDF8] flex items-center justify-center shrink-0 font-bold text-[10px]">
                            AI
                          </div>
                        )}
                        <div
                          className={`p-3.5 rounded-2xl max-w-lg leading-relaxed ${
                            m.role === "user"
                              ? "bg-[#38BDF8] text-[#050816] font-bold"
                              : "bg-white/5 border border-white/10 text-slate-200"
                          }`}
                        >
                          {m.text}
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Input Form */}
                  <form onSubmit={handleSend} className="flex gap-2">
                    <input
                      type="text"
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      placeholder="Ask Pilot AI anything about your career preparation..."
                      className="flex-1 px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-[#38BDF8]"
                    />
                    <button
                      type="submit"
                      className="px-4 py-2.5 rounded-xl bg-[#38BDF8] text-[#050816] font-bold text-xs flex items-center gap-1 hover:bg-[#38BDF8]/90"
                    >
                      <Send className="w-3.5 h-3.5" />
                    </button>
                  </form>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

        </div>

      </div>
    </section>
  );
}
