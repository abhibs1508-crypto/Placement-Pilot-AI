"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { Sparkles, MapPin, CheckCircle2, Lock, ArrowRight, Code } from "lucide-react";

export function RoadmapExperienceSection() {
  const [selectedNode, setSelectedNode] = useState("System Design & Architecture");

  const nodeDetails: Record<string, any> = {
    "React & Next.js Fundamentals": {
      status: "Completed",
      estimatedHours: "24 Hours",
      salaryImpact: "+$15,000",
      readinessBoost: "+18%",
      desc: "Server Components, App Router, Client State Hydration, and Layout Architecture."
    },
    "System Design & Architecture": {
      status: "In Progress",
      estimatedHours: "40 Hours",
      salaryImpact: "+$35,000",
      readinessBoost: "+24%",
      desc: "Load Balancing, Redis Distributed Caching, Database Sharding, and Microservice Communication."
    },
    "Advanced DSA & Graph Theory": {
      status: "Unlocked",
      estimatedHours: "50 Hours",
      salaryImpact: "+$40,000",
      readinessBoost: "+28%",
      desc: "Dijkstra, Topological Sort, Dynamic Programming, Segment Trees, and Trie Optimization."
    },
    "Docker & Cloud DevOps": {
      status: "Locked",
      estimatedHours: "30 Hours",
      salaryImpact: "+$20,000",
      readinessBoost: "+15%",
      desc: "Containerization, Kubernetes Pods, CI/CD Pipeline Automation, and AWS Deployment."
    }
  };

  return (
    <section id="roadmaps" className="py-32 relative bg-[#050816] overflow-hidden border-t border-white/10">
      
      {/* Background ambient glow */}
      <div className="absolute top-1/2 right-0 w-[500px] h-[500px] bg-[#22D3EE]/10 blur-[180px] pointer-events-none rounded-full" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-16">
        
        {/* Section Header */}
        <div className="text-center space-y-4 max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full border border-[#22D3EE]/30 bg-[#22D3EE]/10 text-xs font-extrabold text-[#22D3EE]">
            <Sparkles className="w-3.5 h-3.5" /> SECTION 07 • INTERACTIVE SKILL ROADMAPS
          </div>
          <h2 className="text-4xl sm:text-6xl font-extrabold text-white tracking-tight font-heading">
            Skill Trees Inspired By <br />
            <span className="text-gradient-cyan">Roadmap.sh Precision.</span>
          </h2>
          <p className="text-slate-400 text-base sm:text-lg font-medium">
            Explore interactive milestone dependency trees with automated skill unlock progression.
          </p>
        </div>

        {/* Interactive Roadmap Viewport Container */}
        <div className="max-w-5xl mx-auto rounded-3xl border border-white/10 bg-[#0B1120] p-8 sm:p-10 shadow-[0_30px_100px_rgba(0,0,0,0.8)] space-y-8 backdrop-blur-2xl">
          
          <div className="flex items-center justify-between border-b border-white/10 pb-4">
            <span className="text-xs font-extrabold text-white font-mono flex items-center gap-2">
              <MapPin className="w-4 h-4 text-[#38BDF8]" /> Full Stack Engineering Roadmap • Candidate Progress
            </span>
            <span className="px-3 py-1 rounded-full bg-[#10B981]/20 text-[#10B981] text-xs font-extrabold">
              75% Path Progress
            </span>
          </div>

          {/* Node Graph Line Connection */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 relative">
            {Object.keys(nodeDetails).map((node, idx) => {
              const info = nodeDetails[node];
              const isSelected = selectedNode === node;

              return (
                <motion.button
                  key={node}
                  whileHover={{ y: -4 }}
                  onClick={() => setSelectedNode(node)}
                  className={`p-5 rounded-2xl border text-left flex flex-col justify-between h-36 transition-all duration-300 relative ${
                    isSelected
                      ? "bg-white/8 border-[#38BDF8] shadow-[0_0_30px_rgba(56,189,248,0.3)]"
                      : "bg-white/3 border-white/8 hover:border-white/20"
                  }`}
                >
                  <div className="flex justify-between items-center text-xs font-extrabold">
                    <span className="text-slate-400">NODE 0{idx + 1}</span>
                    {info.status === "Completed" && <CheckCircle2 className="w-4 h-4 text-emerald-400" />}
                    {info.status === "In Progress" && <span className="w-2 h-2 rounded-full bg-[#38BDF8] animate-ping" />}
                    {info.status === "Locked" && <Lock className="w-4 h-4 text-slate-500" />}
                  </div>

                  <div className="text-xs font-extrabold text-white leading-snug">
                    {node}
                  </div>

                  <span
                    className={`text-[10px] font-bold font-mono ${
                      info.status === "Completed"
                        ? "text-emerald-400"
                        : info.status === "In Progress"
                        ? "text-[#38BDF8]"
                        : "text-slate-500"
                    }`}
                  >
                    {info.status}
                  </span>
                </motion.button>
              );
            })}
          </div>

          {/* Selected Node Details Drawer */}
          {nodeDetails[selectedNode] && (
            <motion.div
              key={selectedNode}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-6 rounded-2xl bg-white/4 border border-white/8 space-y-4 text-xs text-slate-300"
            >
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-3">
                <div className="font-extrabold text-white text-base font-heading">{selectedNode}</div>
                <div className="flex items-center gap-4 text-xs font-mono font-bold">
                  <span className="text-slate-400">Duration: {nodeDetails[selectedNode].estimatedHours}</span>
                  <span className="text-emerald-400">Readiness: {nodeDetails[selectedNode].readinessBoost}</span>
                  <span className="text-[#38BDF8]">Salary Boost: {nodeDetails[selectedNode].salaryImpact}</span>
                </div>
              </div>
              <p className="leading-relaxed">
                {nodeDetails[selectedNode].desc}
              </p>
            </motion.div>
          )}

        </div>

      </div>
    </section>
  );
}
