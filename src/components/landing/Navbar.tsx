"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Sparkles, Shield, Cpu, User } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { LogoutButton } from "@/components/auth/logout-button";

export function Navbar() {
  const { dbUser } = useAuth();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 20) {
        setScrolled(true);
      } else {
        setScrolled(false);
      }
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <motion.header
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        scrolled
          ? "bg-[#050816]/85 backdrop-blur-2xl border-b border-white/10 shadow-[0_10px_30px_rgba(0,0,0,0.8)] py-3"
          : "bg-transparent py-5"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
        
        {/* Brand Logo with Glow Treatment */}
        <Link href="/" className="flex items-center gap-3 group relative">
          <div className="relative">
            <div className="absolute -inset-2 rounded-xl bg-gradient-to-r from-[#38BDF8] via-[#8B5CF6] to-[#22D3EE] opacity-30 blur-lg group-hover:opacity-80 transition-opacity duration-500" />
            <Image
              src="/sortlogo.png"
              alt="PlacementPilot AI Logo"
              width={160}
              height={40}
              className="h-9 w-auto object-contain relative z-10 transition-transform duration-300 group-hover:scale-105"
              priority
            />
          </div>
          <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-widest bg-white/5 border border-white/10 text-[#38BDF8] backdrop-blur-md">
            <span className="w-1.5 h-1.5 rounded-full bg-[#10B981] animate-ping" />
            V2.4 ENGINE LIVE
          </span>
        </Link>

        {/* Center Nav Links */}
        <nav className="hidden md:flex items-center gap-8 text-xs font-semibold tracking-wide text-slate-300">
          {[
            { name: "Story", href: "#story" },
            { name: "Features", href: "#features" },
            { name: "Company Hub", href: "#companies" },
            { name: "Skill Roadmaps", href: "#roadmaps" },
            { name: "AI Interview Studio", href: "#interview" },
            { name: "Leaderboard", href: "#community" },
          ].map((link, idx) => (
            <a
              key={idx}
              href={link.href}
              className="relative hover:text-white transition-colors group py-1"
            >
              {link.name}
              <span className="absolute bottom-0 left-0 w-0 h-[2px] bg-gradient-to-r from-[#38BDF8] to-[#22D3EE] group-hover:w-full transition-all duration-300 rounded-full" />
            </a>
          ))}
        </nav>

        {/* Action Buttons */}
        <div className="flex items-center gap-3">
          {dbUser ? (
            <div className="flex items-center gap-4">
              <Link href="/dashboard">
                <button className="text-xs font-bold text-[#38BDF8] hover:text-[#22D3EE] px-4 py-2 rounded-xl transition-all hover:bg-white/5 border border-[#38BDF8]/20">
                  Dashboard
                </button>
              </Link>
              <div className="flex items-center gap-2">
                <span className="hidden sm:inline-block text-xs font-semibold text-slate-300">
                  {dbUser.fullName || dbUser.email}
                </span>
                <div className="relative group">
                  {dbUser.avatar ? (
                    <img
                      src={dbUser.avatar}
                      alt={dbUser.fullName || "User Avatar"}
                      className="w-9 h-9 rounded-xl border border-white/20 shadow-md object-cover cursor-pointer"
                    />
                  ) : (
                    <div className="w-9 h-9 rounded-xl bg-[#38BDF8]/20 border border-[#38BDF8]/30 flex items-center justify-center font-extrabold text-xs text-[#38BDF8] shadow-[0_0_15px_rgba(56,189,248,0.2)] cursor-pointer">
                      <User className="w-4 h-4 text-[#38BDF8]" />
                    </div>
                  )}
                  <div className="absolute right-0 mt-2 w-36 rounded-xl border border-white/10 bg-[#0B1120] p-1 shadow-lg opacity-0 pointer-events-none group-hover:opacity-100 group-hover:pointer-events-auto transition-all z-50">
                    <LogoutButton />
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <>
              <Link href="/login">
                <button className="text-xs font-bold text-slate-300 hover:text-white px-4 py-2 rounded-xl transition-all hover:bg-white/5">
                  Sign In
                </button>
              </Link>

              <Link href="/register">
                <motion.button
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  className="relative group overflow-hidden rounded-xl p-[1px] font-bold text-xs"
                >
                  <span className="absolute inset-0 bg-gradient-to-r from-[#38BDF8] via-[#8B5CF6] to-[#22D3EE] rounded-xl group-hover:opacity-100 opacity-80 transition-opacity" />
                  <span className="relative flex items-center gap-2 px-4 py-2 rounded-[11px] bg-[#050816] text-white font-bold transition-all duration-300 group-hover:bg-transparent group-hover:text-[#050816]">
                    <Sparkles className="w-3.5 h-3.5 text-[#38BDF8] group-hover:text-[#050816]" />
                    Start Your Journey
                    <ArrowRight className="w-3.5 h-3.5 text-[#38BDF8] group-hover:text-[#050816] group-hover:translate-x-0.5 transition-transform" />
                  </span>
                </motion.button>
              </Link>
            </>
          )}
        </div>

      </div>
    </motion.header>
  );
}
