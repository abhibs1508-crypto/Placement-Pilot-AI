"use client";

import React from "react";
import { motion } from "framer-motion";
import { FileText, MessageSquare, MapPin, Code, Trophy, Eye, Sparkles } from "lucide-react";

export function CareerHealthGrid() {
  const cards = [
    {
      title: "Resume Strength",
      stat: "88%",
      desc: "ATS verified • 28 technical keywords extracted",
      icon: FileText,
      color: "#38BDF8",
      detail: "Top 4% formatting readability"
    },
    {
      title: "Interview Readiness",
      stat: "9.2/10",
      desc: "Fluent verbal logic • 18 mock rounds",
      icon: MessageSquare,
      color: "#22D3EE",
      detail: "DSA accuracy 94%"
    },
    {
      title: "Roadmap Progress",
      stat: "75%",
      desc: "12 nodes unlocked • 4 remaining",
      icon: MapPin,
      color: "#8B5CF6",
      detail: "Next: System Architecture"
    },
    {
      title: "Portfolio Strength",
      stat: "4 Apps",
      desc: "Deployed microservices & cloud architectures",
      icon: Code,
      color: "#7C3AED",
      detail: "GitHub verification active"
    },
    {
      title: "Market Competitiveness",
      stat: "Top 5%",
      desc: "Tier 1 Product candidate benchmark",
      icon: Trophy,
      color: "#F59E0B",
      detail: "Salary range $135k-$150k"
    },
    {
      title: "Recruiter Attraction",
      stat: "95%",
      desc: "Search index visibility score",
      icon: Eye,
      color: "#10B981",
      detail: "14 company shortlist matches"
    }
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h3 className="text-xl font-extrabold text-white font-heading flex items-center gap-2">
            Career Health Matrix <Sparkles className="w-4 h-4 text-[#38BDF8]" />
          </h3>
          <p className="text-xs text-slate-400 font-medium">
            Real-time audit across candidate resume, interviews, skill tree, and recruiter appeal.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {cards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <motion.div
              key={idx}
              whileHover={{ y: -6, scale: 1.02 }}
              className="p-6 rounded-3xl border border-white/10 bg-[#0B1120] backdrop-blur-2xl space-y-4 shadow-[0_15px_40px_rgba(0,0,0,0.6)] group hover:border-[#38BDF8]/40 transition-all duration-300 relative overflow-hidden"
            >
              {/* Subtle top glow bar */}
              <div
                className="absolute top-0 left-0 right-0 h-1 opacity-60 group-hover:opacity-100 transition-opacity"
                style={{ backgroundColor: card.color }}
              />

              <div className="flex justify-between items-start">
                <div className="w-10 h-10 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-white shrink-0 group-hover:scale-110 transition-transform">
                  <Icon className="w-5 h-5" style={{ color: card.color }} />
                </div>
                <span className="text-2xl font-extrabold text-white font-heading font-mono">
                  {card.stat}
                </span>
              </div>

              <div className="space-y-1">
                <h4 className="text-sm font-extrabold text-white font-heading">{card.title}</h4>
                <p className="text-xs text-slate-400 font-medium leading-snug">{card.desc}</p>
              </div>

              <div className="p-2.5 rounded-xl bg-white/3 border border-white/6 text-[11px] font-mono text-slate-300 flex justify-between items-center">
                <span>{card.detail}</span>
                <span className="w-1.5 h-1.5 rounded-full bg-[#10B981] animate-ping" />
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
