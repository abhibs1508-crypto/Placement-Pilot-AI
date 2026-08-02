"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Sparkles } from "lucide-react";

export function FinalCtaSection() {
  return (
    <section className="py-36 relative bg-[#050816] overflow-hidden">
      
      {/* Light Burst Burst Backdrop */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[900px] h-[600px] bg-gradient-to-r from-[#38BDF8]/20 via-[#8B5CF6]/25 to-[#22D3EE]/20 blur-[180px] pointer-events-none rounded-full" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        <motion.div
          whileHover={{ scale: 1.01 }}
          className="rounded-3xl border border-[#38BDF8]/40 bg-gradient-to-br from-[#0B1120] via-[#050816] to-[#0B1120] p-10 sm:p-20 text-center space-y-8 shadow-[0_30px_100px_rgba(56,189,248,0.25)] relative overflow-hidden backdrop-blur-2xl"
        >
          {/* Top Tag */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-[#38BDF8]/30 bg-[#38BDF8]/10 text-xs font-extrabold text-[#38BDF8]">
            <Sparkles className="w-4 h-4 text-[#38BDF8] animate-pulse" />
            <span>JOIN THOUSANDS OF PLACED CANDIDATES</span>
          </div>

          {/* Headline */}
          <h2 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold text-white tracking-tight leading-[1.1] font-heading max-w-4xl mx-auto">
            Ready To Become <br />
            <span className="text-gradient-cyan">Placement Ready?</span>
          </h2>

          <p className="text-slate-400 text-base sm:text-xl font-medium max-w-2xl mx-auto">
            Launch your personal AI career operating system today. Analyze your resume, build personalized skill roadmaps, and land your dream tech offer.
          </p>

          {/* CTA Magnetic Button */}
          <div className="pt-4 flex justify-center">
            <Link href="/register">
              <motion.button
                whileHover={{ scale: 1.06, boxShadow: "0 0 50px rgba(56,189,248,0.6)" }}
                whileTap={{ scale: 0.98 }}
                className="h-16 px-10 rounded-2xl bg-gradient-to-r from-[#38BDF8] via-[#0284C7] to-[#22D3EE] text-[#050816] font-extrabold text-lg flex items-center justify-center gap-3 shadow-[0_15px_40px_rgba(56,189,248,0.4)] transition-all duration-300"
              >
                Launch My Career Journey
                <ArrowRight className="w-5 h-5" />
              </motion.button>
            </Link>
          </div>

        </motion.div>

      </div>
    </section>
  );
}
