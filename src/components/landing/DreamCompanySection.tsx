"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, Building2, Target, ArrowRight, CheckCircle2, Clock } from "lucide-react";

export function DreamCompanySection() {
  const [selectedCompany, setSelectedCompany] = useState("Google");

  const companyData: Record<string, any> = {
    Google: {
      tier: "Tier 1 Global Tech",
      match: "84%",
      timeline: "90 Days",
      gap: "Distributed Caching & System Architecture",
      topics: ["Graph Algorithms", "LLD Patterns", "System Scalability", "Behavioral Leadership"],
      tip: "Focus heavily on Graph Traversal (BFS/DFS), Cache Eviction Policies, and Google Go-to System Design templates."
    },
    Microsoft: {
      tier: "Tier 1 Enterprise Tech",
      match: "91%",
      timeline: "45 Days",
      gap: "Azure Cloud Infrastructure & OOP",
      topics: ["Data Structures", "System Design", "C# / Java OOP", "Cloud Architecture"],
      tip: "Emphasize Object-Oriented Design principles (SOLID), Azure fundamentals, and Clean Code practices."
    },
    Amazon: {
      tier: "Tier 1 E-Commerce & AWS",
      match: "78%",
      timeline: "120 Days",
      gap: "Amazon Leadership Principles & LLD",
      topics: ["16 Leadership Principles", "Object Oriented Design", "DSA", "Distributed Systems"],
      tip: "Prepare 10 STAR format stories highlighting Ownership, Customer Obsession, and Bias for Action."
    },
    Adobe: {
      tier: "Creative Cloud Unicorn",
      match: "88%",
      timeline: "60 Days",
      gap: "Computer Graphics & Frontend Tuning",
      topics: ["Render Pipeline Optimization", "React / C++", "Algorithms", "UI Component Design"],
      tip: "Review web performance vital metrics, event loop latency, and canvas rendering optimizations."
    },
    Apple: {
      tier: "Consumer Hardware & OS",
      match: "76%",
      timeline: "110 Days",
      gap: "Low-Level Memory Management & JS Core",
      topics: ["Memory Allocation", "System Concurrency", "Algorithms", "Clean Architecture"],
      tip: "Master JavaScript engine memory allocation, Garbage Collection cycles, and event dispatchers."
    },
    Meta: {
      tier: "Social & AI Infrastructure",
      match: "82%",
      timeline: "75 Days",
      gap: "High-Speed LeetCode Medium/Hard Solving",
      topics: ["Fast DSA Problem Solving", "Product Architecture", "React Fiber", "GraphQL API"],
      tip: "Speed is key: practice solving LeetCode Medium algorithms in under 18 minutes with clean syntax."
    },
    Netflix: {
      tier: "High Scale Streaming Infrastructure",
      match: "72%",
      timeline: "130 Days",
      gap: "Microservices Chaos Engineering",
      topics: ["Distributed Queues", "Kafka Streaming", "System Resilience", "Java / Node"],
      tip: "Demonstrate deep understanding of pub/sub messaging, rate limiting, and circuit breaker patterns."
    }
  };

  return (
    <section id="companies" className="py-32 relative bg-[#050816] overflow-hidden">
      
      {/* Radial backlight */}
      <div className="absolute top-1/2 left-0 w-[500px] h-[500px] bg-[#8B5CF6]/10 blur-[180px] pointer-events-none rounded-full" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-16">
        
        {/* Header */}
        <div className="text-center space-y-4 max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full border border-[#F59E0B]/30 bg-[#F59E0B]/10 text-xs font-extrabold text-[#F59E0B]">
            <Sparkles className="w-3.5 h-3.5" /> SECTION 06 • DREAM COMPANY EXPERIENCE
          </div>
          <h2 className="text-4xl sm:text-6xl font-extrabold text-white tracking-tight font-heading">
            Target Your Dream Company. <br />
            <span className="text-gradient-gold">Close The Gap.</span>
          </h2>
          <p className="text-slate-400 text-base sm:text-lg font-medium">
            Click any company to preview real-time candidate readiness benchmarks and AI strategic preparation guidelines.
          </p>
        </div>

        {/* Company Floating Cards Bar */}
        <div className="flex flex-wrap justify-center gap-3">
          {Object.keys(companyData).map((comp) => {
            const isSelected = selectedCompany === comp;
            return (
              <motion.button
                key={comp}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setSelectedCompany(comp)}
                className={`px-5 py-3 rounded-2xl text-xs font-extrabold transition-all duration-300 ${
                  isSelected
                    ? "bg-[#38BDF8] text-[#050816] shadow-[0_0_30px_rgba(56,189,248,0.4)]"
                    : "bg-white/4 text-slate-300 border border-white/8 hover:border-white/20 hover:text-white"
                }`}
              >
                {comp}
              </motion.button>
            );
          })}
        </div>

        {/* Selected Company Intelligence Showcase Panel */}
        <AnimatePresence mode="wait">
          <motion.div
            key={selectedCompany}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.4 }}
            className="max-w-4xl mx-auto rounded-3xl border border-white/10 bg-[#0B1120] p-8 sm:p-10 shadow-[0_30px_100px_rgba(0,0,0,0.8)] space-y-8 backdrop-blur-2xl"
          >
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 border-b border-white/10 pb-6">
              <div className="space-y-1">
                <div className="flex items-center gap-3">
                  <h3 className="text-3xl font-extrabold text-white font-heading">{selectedCompany}</h3>
                  <span className="px-3 py-1 rounded-full bg-white/5 border border-white/10 text-xs font-bold text-slate-300">
                    {companyData[selectedCompany].tier}
                  </span>
                </div>
                <p className="text-xs text-slate-400 font-mono">
                  Primary Gap: <span className="text-amber-400 font-semibold">{companyData[selectedCompany].gap}</span>
                </p>
              </div>

              <div className="flex items-center gap-6">
                <div>
                  <span className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400 block">Candidate Match</span>
                  <span className="text-3xl font-extrabold text-[#38BDF8] font-heading">{companyData[selectedCompany].match}</span>
                </div>
                <div>
                  <span className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400 block">Prep Timeline</span>
                  <span className="text-3xl font-extrabold text-white font-heading">{companyData[selectedCompany].timeline}</span>
                </div>
              </div>
            </div>

            {/* Tested Topics */}
            <div className="space-y-3">
              <span className="text-xs font-extrabold text-slate-300 uppercase tracking-wider block">
                Frequently Assessed Engineering Topics:
              </span>
              <div className="flex flex-wrap gap-2.5">
                {companyData[selectedCompany].topics.map((t: string, idx: number) => (
                  <span
                    key={idx}
                    className="px-3.5 py-1.5 rounded-xl bg-[#38BDF8]/10 border border-[#38BDF8]/30 text-xs font-semibold text-[#38BDF8]"
                  >
                    {t}
                  </span>
                ))}
              </div>
            </div>

            {/* Prep Tip Drawer */}
            <div className="p-5 rounded-2xl bg-white/4 border border-white/8 space-y-2 text-xs text-slate-300 leading-relaxed font-medium">
              <div className="flex items-center gap-2 font-bold text-[#F59E0B]">
                <Sparkles className="w-4 h-4" /> Pilot AI Strategic Tip
              </div>
              <p>"{companyData[selectedCompany].tip}"</p>
            </div>

          </motion.div>
        </AnimatePresence>

      </div>
    </section>
  );
}
