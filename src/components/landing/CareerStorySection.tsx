"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  UploadCloud,
  Brain,
  Compass,
  MapPin,
  MessageSquare,
  Building2,
  Trophy,
  CheckCircle2,
  ArrowRight,
  Sparkles
} from "lucide-react";

export function CareerStorySection() {
  const [activeChapter, setActiveChapter] = useState(0);

  const chapters = [
    {
      id: "ch1",
      number: "01",
      title: "Upload Resume",
      tagline: "Instant Deep Parsing & ATS Health Check",
      desc: "Drag & drop your resume PDF. Pilot AI extracts core technical skills, experience metrics, project depth, and formatting gaps instantly.",
      icon: UploadCloud,
      color: "#38BDF8",
      preview: {
        stat: "94% ATS Score",
        badge: "Parsing Complete",
        detail: "Extracted 28 core technical skills, 4 production projects, and verified work history."
      }
    },
    {
      id: "ch2",
      number: "02",
      title: "AI Analysis",
      tagline: "Deep Skill Matrix & Competency Benchmarking",
      desc: "Our neural engine audits your technical foundation against real industry expectations to highlight hidden strengths and missing competencies.",
      icon: Brain,
      color: "#22D3EE",
      preview: {
        stat: "Top 8% Candidate",
        badge: "Skill Audit",
        detail: "High proficiency in Full Stack React & Node; System Design gap detected."
      }
    },
    {
      id: "ch3",
      number: "03",
      title: "Career Discovery",
      tagline: "AI-Matched Role Recommendations",
      desc: "Discover high-growth career tracks tailored specifically to your background—Full Stack Developer, AI Engineer, Backend Architect, or Product Analyst.",
      icon: Compass,
      color: "#8B5CF6",
      preview: {
        stat: "98% Role Match",
        badge: "Full Stack SDE",
        detail: "Matched to 140+ active hiring postings with average package target $120k+."
      }
    },
    {
      id: "ch4",
      number: "04",
      title: "Roadmap Generation",
      tagline: "Personalized Milestone Skill Tree",
      desc: "Receive an interactive, step-by-step roadmap inspired by roadmap.sh with exact skill nodes, prerequisite trees, and estimated completion times.",
      icon: MapPin,
      color: "#7C3AED",
      preview: {
        stat: "14 Milestones",
        badge: "Skill Path Active",
        detail: "Custom path created focusing on System Architecture, Docker, and Distributed Caching."
      }
    },
    {
      id: "ch5",
      number: "05",
      title: "Interview Preparation",
      tagline: "Multilingual Voice & Text AI Mock Copilot",
      desc: "Simulate real-time technical and behavioral interview rounds in 11 languages with instant vocal feedback, transcript auditing, and logic scores.",
      icon: MessageSquare,
      color: "#38BDF8",
      preview: {
        stat: "9.2/10 Verbal Logic",
        badge: "Live Audio Copilot",
        detail: "Practiced 45 technical questions across DSA & System Architecture with live voice feedback."
      }
    },
    {
      id: "ch6",
      number: "06",
      title: "Dream Company Tracking",
      tagline: "Target Tier 1 Company Match Engine",
      desc: "Benchmark your exact readiness against hiring standards at Google, Microsoft, Amazon, Meta, and Apple with targeted gap closure plans.",
      icon: Building2,
      color: "#F59E0B",
      preview: {
        stat: "84% Google Ready",
        badge: "Target Tier 1",
        detail: "Only 2 project gaps remaining to reach 95%+ Google SDE interview selection rate."
      }
    },
    {
      id: "ch7",
      number: "07",
      title: "Placement Success",
      tagline: "Offer Forecast & Career Launch",
      desc: "Track candidate XP growth, placement probability curves, and enter recruiter referral pipelines with verified readiness credentials.",
      icon: Trophy,
      color: "#10B981",
      preview: {
        stat: "Offer Secured",
        badge: "Dream Placement",
        detail: "Placement readiness achieved! Candidate placed at Tier 1 Product Unicorn."
      }
    }
  ];

  return (
    <section id="story" className="py-32 relative bg-[#050816] overflow-hidden">
      
      {/* Glow Orbs */}
      <div className="absolute top-1/2 left-0 w-[500px] h-[500px] bg-[#8B5CF6]/10 blur-[150px] pointer-events-none rounded-full" />
      <div className="absolute bottom-0 right-0 w-[500px] h-[500px] bg-[#38BDF8]/10 blur-[150px] pointer-events-none rounded-full" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-16">
        
        {/* Section Header */}
        <div className="text-center space-y-4 max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full border border-[#8B5CF6]/30 bg-[#8B5CF6]/10 text-xs font-extrabold text-[#8B5CF6]">
            <Sparkles className="w-3.5 h-3.5" /> SECTION 02 • TRANSFORMATION STORY
          </div>
          <h2 className="text-4xl sm:text-6xl font-extrabold text-white tracking-tight font-heading">
            Your Career Transformation. <br />
            <span className="text-gradient-purple">Told In 7 Automated Chapters.</span>
          </h2>
          <p className="text-slate-400 text-base sm:text-lg font-medium">
            Click or scroll through the timeline to explore how PlacementPilot AI guides you from raw candidate to top 1% placed engineer.
          </p>
        </div>

        {/* Interactive Story Timeline Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          
          {/* Left Column: Vertical Animated Timeline Cable */}
          <div className="lg:col-span-5 space-y-3">
            {chapters.map((ch, idx) => {
              const Icon = ch.icon;
              const isActive = activeChapter === idx;

              return (
                <motion.div
                  key={ch.id}
                  onClick={() => setActiveChapter(idx)}
                  whileHover={{ x: 6 }}
                  className={`cursor-pointer p-4 rounded-2xl border transition-all duration-300 flex items-center justify-between gap-4 ${
                    isActive
                      ? "bg-white/8 border-[#38BDF8]/50 shadow-[0_0_30px_rgba(56,189,248,0.2)]"
                      : "bg-white/2 border-white/5 hover:border-white/15 opacity-70 hover:opacity-100"
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center font-extrabold text-xs shrink-0"
                      style={{
                        backgroundColor: isActive ? `${ch.color}25` : "rgba(255,255,255,0.05)",
                        color: ch.color,
                        border: `1px solid ${isActive ? ch.color : "rgba(255,255,255,0.1)"}`
                      }}
                    >
                      {ch.number}
                    </div>
                    <div>
                      <div className="text-sm font-extrabold text-white flex items-center gap-2">
                        {ch.title}
                        {isActive && <span className="w-1.5 h-1.5 rounded-full bg-[#38BDF8] animate-ping" />}
                      </div>
                      <div className="text-xs text-slate-400 font-medium truncate max-w-[220px]">
                        {ch.tagline}
                      </div>
                    </div>
                  </div>

                  <Icon className={`w-5 h-5 shrink-0 transition-colors ${isActive ? "text-[#38BDF8]" : "text-slate-500"}`} />
                </motion.div>
              );
            })}
          </div>

          {/* Right Column: Dynamic Chapter Display Showcase Card */}
          <div className="lg:col-span-7">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeChapter}
                initial={{ opacity: 0, x: 20, scale: 0.98 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={{ opacity: 0, x: -20, scale: 0.98 }}
                transition={{ duration: 0.4 }}
                className="relative rounded-3xl border border-white/10 bg-[#0B1120] p-8 sm:p-10 shadow-[0_20px_80px_rgba(0,0,0,0.8)] space-y-8 backdrop-blur-2xl"
              >
                {/* Chapter Watermark */}
                <div className="absolute top-6 right-8 text-7xl font-extrabold font-heading text-white/5 pointer-events-none">
                  {chapters[activeChapter].number}
                </div>

                {/* Chapter Title Header */}
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-widest text-[#38BDF8]">
                    CHAPTER {chapters[activeChapter].number} OF 07
                  </div>
                  <h3 className="text-3xl sm:text-4xl font-extrabold text-white font-heading">
                    {chapters[activeChapter].title}
                  </h3>
                  <p className="text-sm text-[#38BDF8] font-semibold">
                    {chapters[activeChapter].tagline}
                  </p>
                </div>

                <p className="text-base text-slate-300 leading-relaxed font-medium">
                  {chapters[activeChapter].desc}
                </p>

                {/* Simulated Feature Visual Card */}
                <div className="p-6 rounded-2xl bg-white/4 border border-white/8 space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="px-3 py-1 rounded-full text-xs font-extrabold bg-[#38BDF8]/20 text-[#38BDF8] border border-[#38BDF8]/30">
                      {chapters[activeChapter].preview.badge}
                    </span>
                    <span className="text-xl font-extrabold text-white font-heading">
                      {chapters[activeChapter].preview.stat}
                    </span>
                  </div>

                  <p className="text-xs text-slate-300 font-mono leading-relaxed">
                    "{chapters[activeChapter].preview.detail}"
                  </p>
                </div>

                {/* Next Step Controls */}
                <div className="flex items-center justify-between border-t border-white/10 pt-6">
                  <button
                    disabled={activeChapter === 0}
                    onClick={() => setActiveChapter((prev) => Math.max(0, prev - 1))}
                    className="text-xs font-bold text-slate-400 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                  >
                    ← Previous Chapter
                  </button>

                  <button
                    onClick={() => setActiveChapter((prev) => (prev + 1) % chapters.length)}
                    className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#38BDF8] text-[#050816] font-extrabold text-xs hover:bg-[#38BDF8]/90 transition-colors shadow-lg shadow-sky-500/20"
                  >
                    Next Chapter <ArrowRight className="w-4 h-4" />
                  </button>
                </div>

              </motion.div>
            </AnimatePresence>
          </div>

        </div>

      </div>
    </section>
  );
}
