"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, ChevronDown } from "lucide-react";

export function FaqSection() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  const faqs = [
    {
      q: "How does PlacementPilot AI calculate my placement readiness score?",
      a: "Our neural engine evaluates resume ATS compliance, extracted DSA skills, system architecture breadth, mock interview vocal fluency, and roadmap progress to compute a unified percentage score."
    },
    {
      q: "Can I practice mock interviews in regional languages?",
      a: "Yes! PlacementPilot AI supports voice and text mock interviews in 11 languages including English, Hindi, Gujarati, Tamil, Telugu, Marathi, Bengali, Kannada, Malayalam, Punjabi, and Urdu."
    },
    {
      q: "Are the dream company roadmaps personalized?",
      a: "Absolutely. Rather than static templates, our AI identifies your candidate skill gaps relative to hiring criteria at target companies like Google, Microsoft, and Amazon to generate a custom milestone path."
    },
    {
      q: "How does the AI Career Agent ('Pilot AI') assist me daily?",
      a: "Pilot AI acts as a 24/7 proactive mentor. Every morning it audits your career health, selects your highest-impact next task, runs what-if salary simulations, and updates your timeline."
    }
  ];

  return (
    <section id="faq" className="py-32 relative bg-[#050816] overflow-hidden border-t border-white/10">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-12">
        
        <div className="text-center space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full border border-[#38BDF8]/30 bg-[#38BDF8]/10 text-xs font-extrabold text-[#38BDF8]">
            <Sparkles className="w-3.5 h-3.5" /> SECTION 11 • FREQUENTLY ASKED QUESTIONS
          </div>
          <h2 className="text-4xl sm:text-5xl font-extrabold text-white tracking-tight font-heading">
            Got Questions? <span className="text-gradient-cyan">We Have Answers.</span>
          </h2>
        </div>

        <div className="space-y-4">
          {faqs.map((faq, idx) => {
            const isOpen = openIdx === idx;
            return (
              <div
                key={idx}
                className={`rounded-2xl border transition-all duration-300 overflow-hidden ${
                  isOpen
                    ? "bg-white/6 border-[#38BDF8]/50 shadow-[0_0_30px_rgba(56,189,248,0.15)]"
                    : "bg-white/2 border-white/8 hover:border-white/20"
                }`}
              >
                <button
                  onClick={() => setOpenIdx(isOpen ? null : idx)}
                  className="w-full p-6 text-left flex justify-between items-center text-sm font-extrabold text-white gap-4 font-heading"
                >
                  <span>{faq.q}</span>
                  <ChevronDown
                    className={`w-5 h-5 text-[#38BDF8] shrink-0 transition-transform duration-300 ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                <AnimatePresence>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3 }}
                    >
                      <div className="px-6 pb-6 pt-0 text-xs text-slate-300 leading-relaxed font-medium border-t border-white/5 mt-2">
                        {faq.a}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
}
