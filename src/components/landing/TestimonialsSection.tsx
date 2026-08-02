"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, Star, ChevronLeft, ChevronRight, Quote, ShieldCheck } from "lucide-react";

export function TestimonialsSection() {
  const testimonials = [
    {
      name: "Siddharth Mehta",
      role: "Software Engineer I @ Google",
      text: "PlacementPilot AI transformed my preparation. The 3D readiness score accurately pointed out my gap in distributed caching. Within 60 days, I closed the gap and cleared Google's SDE interview!",
      package: "$145,000 / year",
      stars: 5,
    },
    {
      name: "Ananya Roy",
      role: "SDE-1 @ Microsoft",
      text: "The voice AI mock interviewer is insane. Practicing system architecture out loud with real-time feedback gave me the confidence to ace my live pair programming rounds.",
      package: "$138,000 / year",
      stars: 5,
    },
    {
      name: "Vikramaditya Rao",
      role: "Backend Engineer @ Amazon",
      text: "The ATS resume audit combined with the roadmap.sh style skill tree gave me a clear step-by-step roadmap instead of generic advice. Worth every single minute.",
      package: "$132,000 / year",
      stars: 5,
    }
  ];

  const [active, setActive] = useState(0);

  return (
    <section className="py-32 relative bg-[#050816] overflow-hidden">
      
      {/* Background glow */}
      <div className="absolute top-1/2 right-1/4 w-[600px] h-[500px] bg-[#38BDF8]/10 blur-[180px] pointer-events-none rounded-full" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-16">
        
        <div className="text-center space-y-4 max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full border border-[#38BDF8]/30 bg-[#38BDF8]/10 text-xs font-extrabold text-[#38BDF8]">
            <Sparkles className="w-3.5 h-3.5" /> SECTION 10 • CANDIDATE SUCCESS STORIES
          </div>
          <h2 className="text-4xl sm:text-6xl font-extrabold text-white tracking-tight font-heading">
            Placed At Future <br />
            <span className="text-gradient-cyan">Unicorns & Tech Giants.</span>
          </h2>
        </div>

        {/* Carousel Container */}
        <div className="max-w-3xl mx-auto relative">
          <AnimatePresence mode="wait">
            <motion.div
              key={active}
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -30 }}
              transition={{ duration: 0.4 }}
              className="rounded-3xl border border-white/10 bg-[#0B1120] p-8 sm:p-12 shadow-[0_30px_100px_rgba(0,0,0,0.8)] space-y-6 backdrop-blur-2xl relative"
            >
              <Quote className="w-12 h-12 text-[#38BDF8]/30 absolute top-8 right-8 pointer-events-none" />

              <div className="flex gap-1 text-amber-400">
                {Array.from({ length: testimonials[active].stars }).map((_, i) => (
                  <Star key={i} className="w-5 h-5 fill-amber-400 text-amber-400" />
                ))}
              </div>

              <p className="text-lg sm:text-xl text-slate-200 leading-relaxed font-medium">
                "{testimonials[active].text}"
              </p>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-white/10 pt-6">
                <div>
                  <h4 className="font-extrabold text-white text-base font-heading">
                    {testimonials[active].name}
                  </h4>
                  <p className="text-xs text-[#38BDF8] font-semibold">
                    {testimonials[active].role}
                  </p>
                </div>
                <div className="px-3.5 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-extrabold font-mono">
                  Verified Offer: {testimonials[active].package}
                </div>
              </div>

            </motion.div>
          </AnimatePresence>

          {/* Carousel Arrows */}
          <div className="flex justify-center gap-4 pt-8">
            <button
              onClick={() => setActive((prev) => (prev === 0 ? testimonials.length - 1 : prev - 1))}
              className="w-12 h-12 rounded-2xl bg-white/5 border border-white/10 text-white flex items-center justify-center hover:bg-white/10 transition-colors"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              onClick={() => setActive((prev) => (prev + 1) % testimonials.length)}
              className="w-12 h-12 rounded-2xl bg-white/5 border border-white/10 text-white flex items-center justify-center hover:bg-white/10 transition-colors"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>

        </div>

      </div>
    </section>
  );
}
