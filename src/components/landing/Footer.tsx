"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { Sparkles, Github, Twitter, Linkedin, Mail, ShieldCheck } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-white/10 bg-[#050816] py-20 relative overflow-hidden text-xs text-slate-400">
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-16">
        
        <div className="grid grid-cols-2 md:grid-cols-5 gap-10">
          
          {/* Brand Col */}
          <div className="col-span-2 space-y-5">
            <Link href="/" className="inline-block relative">
              <div className="absolute -inset-2 rounded-xl bg-gradient-to-r from-[#38BDF8] to-[#8B5CF6] opacity-30 blur-md pointer-events-none" />
              <Image
                src="/sortlogo.png"
                alt="PlacementPilot AI"
                width={170}
                height={42}
                className="h-9 w-auto object-contain relative z-10"
              />
            </Link>

            <p className="text-slate-400 text-xs leading-relaxed max-w-sm font-medium">
              Your Personal AI Career Operating System. Empowering candidates with AI-driven resume auditing, personalized roadmaps, mock interview coaching, and dream company gap matrices.
            </p>

            <div className="flex items-center gap-3 pt-2">
              {[
                { icon: Twitter, href: "#" },
                { icon: Github, href: "#" },
                { icon: Linkedin, href: "#" },
                { icon: Mail, href: "#" },
              ].map((s, idx) => {
                const Icon = s.icon;
                return (
                  <a
                    key={idx}
                    href={s.href}
                    className="w-9 h-9 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-slate-400 hover:text-white hover:border-[#38BDF8] hover:bg-[#38BDF8]/10 transition-all"
                  >
                    <Icon className="w-4 h-4" />
                  </a>
                );
              })}
            </div>
          </div>

          {/* Col 2: Product */}
          <div className="space-y-3">
            <h4 className="font-extrabold text-white text-xs uppercase tracking-wider">Product Subsystems</h4>
            <ul className="space-y-2 font-semibold">
              <li><a href="#features" className="hover:text-white transition-colors">Resume Intelligence</a></li>
              <li><a href="#features" className="hover:text-white transition-colors">Career Agent (Pilot AI)</a></li>
              <li><a href="#features" className="hover:text-white transition-colors">Placement Readiness</a></li>
              <li><a href="#preview" className="hover:text-white transition-colors">Live Dashboard</a></li>
            </ul>
          </div>

          {/* Col 3: Intelligence */}
          <div className="space-y-3">
            <h4 className="font-extrabold text-white text-xs uppercase tracking-wider">Career Hub</h4>
            <ul className="space-y-2 font-semibold">
              <li><a href="#roadmaps" className="hover:text-white transition-colors">Skill Trees & Roadmaps</a></li>
              <li><a href="#interview" className="hover:text-white transition-colors">AI Voice Interview Studio</a></li>
              <li><a href="#companies" className="hover:text-white transition-colors">Dream Company Coach</a></li>
              <li><a href="#community" className="hover:text-white transition-colors">XP Candidate Leaderboard</a></li>
            </ul>
          </div>

          {/* Col 4: Platform */}
          <div className="space-y-3">
            <h4 className="font-extrabold text-white text-xs uppercase tracking-wider">Platform</h4>
            <ul className="space-y-2 font-semibold">
              <li><Link href="/login" className="hover:text-white transition-colors">Sign In</Link></li>
              <li><Link href="/register" className="hover:text-white transition-colors">Get Started Free</Link></li>
              <li><Link href="/dashboard" className="hover:text-white transition-colors">Candidate Portal</Link></li>
              <li><a href="#faq" className="hover:text-white transition-colors">FAQ & Support</a></li>
            </ul>
          </div>

        </div>

        {/* Bottom copyright line */}
        <div className="border-t border-white/10 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-slate-500 text-[11px] font-semibold">
          <div>
            © {new Date().getFullYear()} PlacementPilot AI Inc. All rights reserved. Designed for future unicorn engineers.
          </div>
          <div className="flex gap-6">
            <a href="#" className="hover:text-slate-300">Privacy Policy</a>
            <a href="#" className="hover:text-slate-300">Terms of Service</a>
            <a href="#" className="hover:text-slate-300">Security Audit</a>
          </div>
        </div>

      </div>
    </footer>
  );
}
