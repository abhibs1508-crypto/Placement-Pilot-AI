"use client";

import React from "react";
import { CheckCircle2, Clock, Lock, Target, ArrowRight } from "lucide-react";

export function CareerMissionCenter() {
  const milestones = [
    { title: "DSA & Data Structures Mastery", status: "Completed", icon: CheckCircle2, color: "text-emerald-400" },
    { title: "React & Next.js App Router Architecture", status: "Completed", icon: CheckCircle2, color: "text-emerald-400" },
    { title: "Docker Containerization & Redis Microservice", status: "In Progress", icon: Clock, color: "text-amber-400" },
    { title: "Distributed System Design & Sharding", status: "Locked", icon: Lock, color: "text-slate-500" },
  ];

  return (
    <div className="rounded-3xl border border-white/10 bg-[#0B1120] p-6 sm:p-8 shadow-[0_20px_80px_rgba(0,0,0,0.8)] backdrop-blur-2xl space-y-6">
      
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-widest text-[#38BDF8] font-mono">
            <Target className="w-4 h-4" /> SECTION 09 • CAREER MISSION CENTER
          </div>
          <h3 className="text-xl font-extrabold text-white font-heading mt-1">
            Current Goal: Google Software Engineer I
          </h3>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs font-mono text-slate-300">Overall Progress:</span>
          <span className="text-xl font-extrabold text-[#38BDF8] font-heading">74%</span>
        </div>
      </div>

      <div className="space-y-3">
        {milestones.map((m, idx) => {
          const Icon = m.icon;
          return (
            <div key={idx} className="p-4 rounded-2xl bg-white/4 border border-white/8 flex items-center justify-between text-xs font-extrabold">
              <div className="flex items-center gap-3">
                <Icon className={`w-4 h-4 ${m.color}`} />
                <span className="text-white">{m.title}</span>
              </div>
              <span className={`font-mono text-[10px] ${m.color}`}>
                {m.status}
              </span>
            </div>
          );
        })}
      </div>

    </div>
  );
}
