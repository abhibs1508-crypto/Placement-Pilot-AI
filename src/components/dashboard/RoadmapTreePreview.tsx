"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { Map, CheckCircle2, Lock, Sparkles, ArrowRight } from "lucide-react";

export function RoadmapTreePreview() {
  const [activeNode, setActiveNode] = useState("Distributed Redis Cache");

  const nodes = [
    { title: "React & Next.js App Router", status: "Completed", boost: "+18%" },
    { title: "Distributed Redis Cache", status: "In Progress", boost: "+24%" },
    { title: "Advanced Graph Algorithms", status: "Unlocked", boost: "+28%" },
    { title: "Docker & AWS Deployment", status: "Locked", boost: "+15%" },
  ];

  return (
    <div className="rounded-3xl border border-white/10 bg-[#0B1120] p-6 sm:p-8 shadow-[0_20px_80px_rgba(0,0,0,0.8)] backdrop-blur-2xl space-y-6">
      
      <div className="flex items-center justify-between border-b border-white/10 pb-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-widest text-[#22D3EE] font-mono">
            <Map className="w-4 h-4" /> SECTION 05 • SKILL TREE ROADMAP PREVIEW
          </div>
          <h3 className="text-xl font-extrabold text-white font-heading mt-1">
            Full Stack SDE Milestone Tree
          </h3>
        </div>
        <span className="px-3 py-1 rounded-full bg-[#22D3EE]/20 text-[#22D3EE] text-xs font-extrabold font-mono">
          75% Path Completed
        </span>
      </div>

      {/* Interactive Node Graph Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        {nodes.map((n, idx) => {
          const isSelected = activeNode === n.title;
          return (
            <motion.button
              key={n.title}
              whileHover={{ y: -4 }}
              onClick={() => setActiveNode(n.title)}
              className={`p-4 rounded-2xl border text-left flex flex-col justify-between h-32 transition-all duration-300 ${
                isSelected
                  ? "bg-white/10 border-[#38BDF8] shadow-[0_0_20px_rgba(56,189,248,0.3)]"
                  : "bg-white/3 border-white/8 hover:border-white/20"
              }`}
            >
              <div className="flex justify-between items-center text-[10px] font-extrabold text-slate-400 font-mono">
                <span>STEP 0{idx + 1}</span>
                {n.status === "Completed" && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />}
                {n.status === "In Progress" && <span className="w-2 h-2 rounded-full bg-[#38BDF8] animate-ping" />}
                {n.status === "Locked" && <Lock className="w-3.5 h-3.5 text-slate-500" />}
              </div>

              <div className="text-xs font-extrabold text-white leading-snug">
                {n.title}
              </div>

              <span className="text-[10px] text-emerald-400 font-mono">
                {n.boost} Readiness
              </span>
            </motion.button>
          );
        })}
      </div>

      {/* Selected Node Details Drawer */}
      <div className="p-4 rounded-2xl bg-white/4 border border-white/8 text-xs text-slate-300 flex justify-between items-center font-mono">
        <div>
          <span className="text-white font-extrabold">Active Task: {activeNode}</span>
          <p className="text-[11px] text-slate-400 font-sans mt-0.5">
            Master eviction strategies, pub/sub channels, and memory caching latency.
          </p>
        </div>
        <button className="px-4 py-2 rounded-xl bg-[#38BDF8] text-[#050816] font-extrabold shrink-0 hover:bg-[#38BDF8]/90 transition-colors">
          Start Task
        </button>
      </div>

    </div>
  );
}
