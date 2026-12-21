"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  Compass,
  Sparkles,
  TrendingUp,
  Briefcase,
  Map,
  MessageSquare,
  DollarSign,
  ArrowRight,
  Flame,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  Award,
  Layers,
  BarChart3,
  BookOpen,
  Zap,
  Target,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  ShieldCheck,
  Code2,
} from "lucide-react";
import {
  CareerRecommendationItem,
  CareerOverviewStats,
} from "@/types/careerRecommendation";
import { generateCareerRecommendationsAction } from "@/lib/actions/careerRecommendation";

interface CareerRecommendationsClientProps {
  initialRecommendations: CareerRecommendationItem[];
  initialStats: CareerOverviewStats;
  userName?: string;
}

export default function CareerRecommendationsClient({
  initialRecommendations,
  initialStats,
  userName = "Candidate",
}: CareerRecommendationsClientProps) {
  const [recommendations, setRecommendations] = useState<
    CareerRecommendationItem[]
  >(initialRecommendations);
  const [stats, setStats] = useState<CareerOverviewStats>(initialStats);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"comparison" | "radar">(
    "comparison"
  );
  const [expandedCardIdx, setExpandedCardIdx] = useState<number | null>(0);
  const [selectedDomainFilter, setSelectedDomainFilter] = useState<string>(
    initialRecommendations[0]?.careerName || ""
  );

  const handleRegenerate = async () => {
    setIsGenerating(true);
    setError(null);
    setSuccessMessage(null);

    try {
      const res = await generateCareerRecommendationsAction();
      if (res.success && res.data) {
        setRecommendations(res.data);
        if (res.stats) {
          setStats(res.stats);
        }
        setSuccessMessage("AI Career Recommendations refreshed successfully!");
        setTimeout(() => setSuccessMessage(null), 4000);
      } else {
        setError(res.error || "Failed to generate recommendations.");
      }
    } catch (err: any) {
      setError(err.message || "Failed to communicate with AI service.");
    } finally {
      setIsGenerating(false);
    }
  };

  // Helper for Circular Progress
  const renderCircularScore = (score: number, size = 76, stroke = 6) => {
    const radius = (size - stroke) / 2;
    const circ = 2 * Math.PI * radius;
    const offset = circ - (score / 100) * circ;
    const strokeColor =
      score >= 85
        ? "#10B981"
        : score >= 70
        ? "#38BDF8"
        : score >= 50
        ? "#F59E0B"
        : "#EF4444";

    return (
      <div
        className="relative flex items-center justify-center flex-shrink-0"
        style={{ width: size, height: size }}
      >
        <svg
          className="transform -rotate-90"
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
        >
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke="rgba(255, 255, 255, 0.08)"
            strokeWidth={stroke}
            fill="transparent"
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke={strokeColor}
            strokeWidth={stroke}
            strokeDasharray={circ}
            strokeDashoffset={offset}
            strokeLinecap="round"
            fill="transparent"
            className="transition-all duration-1000 ease-out"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="text-base font-black text-white tracking-tight leading-none">
            {score}%
          </span>
          <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider mt-0.5">
            Match
          </span>
        </div>
      </div>
    );
  };

  const activeRec =
    recommendations.find((r) => r.careerName === selectedDomainFilter) ||
    recommendations[0];

  return (
    <div className="space-y-12 max-w-7xl mx-auto pb-24 font-sans">
      {/* ========================================================================= */}
      {/* SECTION 1: CAREER OVERVIEW */}
      {/* ========================================================================= */}
      <section className="space-y-6">
        <div className="relative rounded-3xl p-6 md:p-8 bg-gradient-to-br from-[#0c132c] via-[#080d20] to-[#050816] border border-white/10 backdrop-blur-2xl shadow-2xl overflow-hidden">
          {/* Subtle Ambient Glow Orbs */}
          <div className="absolute top-0 right-1/4 w-96 h-96 bg-primary/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 right-0 w-80 h-80 bg-secondary/15 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-3 max-w-2xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/25 text-primary text-xs font-bold tracking-wide">
                <Sparkles className="w-3.5 h-3.5 text-primary animate-pulse" />
                <span>PlacementPilot AI • Career Intelligence Architecture</span>
              </div>
              <h1 className="text-3xl md:text-4xl font-black text-white tracking-tight font-heading">
                AI Career Recommendations
              </h1>
              <p className="text-sm md:text-base text-slate-300 font-medium leading-relaxed">
                Welcome, <span className="text-white font-bold">{userName}</span>. Our deep learning recommendation engine evaluated your resume skills, project codebases, database systems, and ATS metrics across 15 high-demand tech domains to curate your optimal career paths.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                onClick={handleRegenerate}
                disabled={isGenerating}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-gradient-to-r from-primary to-[#22D3EE] text-[#050816] text-xs font-black tracking-wide hover:brightness-110 active:scale-95 transition-all shadow-lg shadow-primary/25 disabled:opacity-50"
              >
                <RefreshCw
                  className={`w-4 h-4 ${isGenerating ? "animate-spin" : ""}`}
                />
                {isGenerating ? "Analyzing Profile..." : "Re-evaluate Profile"}
              </button>

              <Link
                href="/dashboard/resume"
                className="inline-flex items-center gap-2 px-4 py-3 rounded-2xl bg-white/[0.04] hover:bg-white/[0.08] text-slate-200 hover:text-white text-xs font-bold border border-white/10 transition-all"
              >
                <Code2 className="w-4 h-4 text-slate-400" />
                Resume Scanner
              </Link>
            </div>
          </div>

          {/* Toast / Alert notices */}
          {successMessage && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-4 p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-semibold flex items-center gap-2"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{successMessage}</span>
            </motion.div>
          )}

          {error && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-4 p-3 rounded-xl bg-red-500/15 border border-red-500/30 text-red-300 text-xs font-semibold flex items-center gap-2"
            >
              <AlertTriangle className="w-4 h-4" />
              <span>{error}</span>
            </motion.div>
          )}

          {/* Overview Key Metrics Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-8 pt-6 border-t border-white/10">
            <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/5 backdrop-blur-md">
              <div className="flex items-center justify-between text-slate-400 text-xs font-bold uppercase tracking-wider mb-1">
                <span>Top Match</span>
                <Award className="w-4 h-4 text-emerald-400" />
              </div>
              <p className="text-lg md:text-xl font-extrabold text-white truncate" title={stats.topCareer}>
                {stats.topCareer}
              </p>
              <p className="text-xs font-bold text-emerald-400 mt-0.5">
                {stats.topMatchScore}% Alignment
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/5 backdrop-blur-md">
              <div className="flex items-center justify-between text-slate-400 text-xs font-bold uppercase tracking-wider mb-1">
                <span>Market Demand</span>
                <Flame className="w-4 h-4 text-amber-400" />
              </div>
              <p className="text-lg md:text-xl font-extrabold text-amber-400">
                {stats.topDemand}%
              </p>
              <p className="text-xs text-slate-400 mt-0.5">
                Very High Hiring Velocity
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/5 backdrop-blur-md">
              <div className="flex items-center justify-between text-slate-400 text-xs font-bold uppercase tracking-wider mb-1">
                <span>Avg Match Score</span>
                <TrendingUp className="w-4 h-4 text-sky-400" />
              </div>
              <p className="text-lg md:text-xl font-extrabold text-sky-400">
                {stats.averageMatchScore}%
              </p>
              <p className="text-xs text-slate-400 mt-0.5">
                Across Top 5 Recommendations
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/5 backdrop-blur-md">
              <div className="flex items-center justify-between text-slate-400 text-xs font-bold uppercase tracking-wider mb-1">
                <span>Salary Potential</span>
                <DollarSign className="w-4 h-4 text-purple-400" />
              </div>
              <p className="text-sm md:text-base font-extrabold text-purple-300 truncate" title={stats.salaryRange}>
                {stats.salaryRange}
              </p>
              <p className="text-xs text-slate-400 mt-0.5">
                Based on current market offers
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* SECTION 2: TOP 5 CAREER CARDS */}
      {/* ========================================================================= */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="space-y-1">
            <h2 className="text-2xl font-black text-white tracking-tight font-heading flex items-center gap-2">
              <Layers className="w-6 h-6 text-primary" />
              Top 5 Recommended Careers
            </h2>
            <p className="text-xs md:text-sm text-slate-400 font-medium">
              Ranked by readiness compatibility. Click cards to reveal in-depth action plans and domain insights.
            </p>
          </div>
        </div>

        {recommendations.length === 0 ? (
          <div className="p-12 text-center rounded-3xl bg-white/[0.02] border border-white/10 space-y-4">
            <Compass className="w-12 h-12 text-primary mx-auto opacity-80" />
            <h3 className="text-lg font-bold text-white">No Career Matches Available</h3>
            <p className="text-xs text-slate-400 max-w-md mx-auto">
              Please analyze your resume or click Re-evaluate Profile above to generate your recommendations.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {recommendations.slice(0, 5).map((rec, index) => {
              const isTop = index === 0;
              const isExpanded = expandedCardIdx === index;

              return (
                <motion.div
                  key={rec.id || rec.careerName || index}
                  id={`domain-${index}`}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35, delay: index * 0.07 }}
                  className={`rounded-3xl border transition-all duration-300 overflow-hidden backdrop-blur-xl ${
                    isTop
                      ? "bg-gradient-to-r from-blue-950/40 via-slate-900/50 to-[#050816] border-[#38BDF8]/40 shadow-2xl shadow-sky-500/10"
                      : "bg-white/[0.03] border-white/10 hover:border-white/20"
                  }`}
                >
                  {/* Card Header Section */}
                  <div
                    onClick={() => setExpandedCardIdx(isExpanded ? null : index)}
                    className="p-6 cursor-pointer flex flex-col md:flex-row md:items-center justify-between gap-6 hover:bg-white/[0.02] transition-colors"
                  >
                    <div className="flex items-start gap-4 sm:gap-6 min-w-0">
                      {/* Rank Badge */}
                      <div className="flex flex-col items-center justify-center">
                        <span
                          className={`w-10 h-10 rounded-2xl flex items-center justify-center font-black text-sm border shadow-inner ${
                            isTop
                              ? "bg-gradient-to-br from-emerald-500 to-sky-500 text-black border-emerald-400 shadow-emerald-500/30"
                              : "bg-white/5 text-slate-300 border-white/10"
                          }`}
                        >
                          #{index + 1}
                        </span>
                        {isTop && (
                          <span className="text-[9px] font-black uppercase text-emerald-400 mt-1 tracking-wider">
                            BEST
                          </span>
                        )}
                      </div>

                      {/* Domain Info */}
                      <div className="space-y-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-xl md:text-2xl font-black text-white tracking-tight font-heading truncate">
                            {rec.careerName}
                          </h3>
                          {rec.learningPriority && (
                            <span
                              className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider border ${
                                rec.learningPriority === "Immediate"
                                  ? "bg-rose-500/20 text-rose-400 border-rose-500/30"
                                  : "bg-amber-500/20 text-amber-400 border-amber-500/30"
                              }`}
                            >
                              {rec.learningPriority} Priority
                            </span>
                          )}
                          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold text-slate-300 bg-white/5 border border-white/10">
                            Growth: {rec.growthPotential}
                          </span>
                        </div>

                        <p className="text-xs md:text-sm text-slate-300 font-medium line-clamp-2 max-w-2xl leading-relaxed">
                          {rec.reason}
                        </p>
                      </div>
                    </div>

                    {/* Right side stats + circular score */}
                    <div className="flex items-center justify-between md:justify-end gap-6 flex-shrink-0">
                      <div className="hidden sm:flex flex-col text-right">
                        <span className="text-[10px] font-bold uppercase text-slate-400 tracking-wider">
                          Est. Salary
                        </span>
                        <span className="text-xs md:text-sm font-extrabold text-emerald-400 truncate max-w-[150px]">
                          {rec.salaryRange}
                        </span>
                        <span className="text-[10px] text-slate-400 mt-0.5">
                          Demand: <strong className="text-white">{rec.industryDemand}%</strong> • Conf: <strong className="text-white">{rec.confidenceScore}%</strong>
                        </span>
                      </div>

                      <div className="flex items-center gap-4">
                        {renderCircularScore(rec.matchScore)}
                        <div className="p-2 rounded-xl bg-white/5 text-slate-400">
                          {isExpanded ? (
                            <ChevronUp className="w-5 h-5" />
                          ) : (
                            <ChevronDown className="w-5 h-5" />
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Expanded Deep Dive Content */}
                  <AnimatePresence>
                    {isExpanded && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.3 }}
                        className="border-t border-white/10 bg-black/30 p-6 md:p-8 space-y-8"
                      >
                        {/* 4-Col Key Pillars Grid */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                          <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/5 space-y-1">
                            <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                              AI Confidence Level
                            </span>
                            <p className="text-lg font-black text-white">
                              {rec.confidenceScore}% High Confidence
                            </p>
                            <p className="text-xs text-slate-400">
                              Based on skills and verified project evidence
                            </p>
                          </div>

                          <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/5 space-y-1">
                            <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                              Market Demand Index
                            </span>
                            <p className="text-lg font-black text-amber-400">
                              {rec.industryDemand} / 100
                            </p>
                            <div className="w-full bg-white/10 h-1.5 rounded-full overflow-hidden mt-2">
                              <div
                                className="bg-amber-400 h-full rounded-full"
                                style={{ width: `${rec.industryDemand}%` }}
                              />
                            </div>
                          </div>

                          <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/5 space-y-1">
                            <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                              Career Growth Potential
                            </span>
                            <p className="text-lg font-black text-purple-300">
                              {rec.growthPotential}
                            </p>
                            <p className="text-xs text-slate-400">
                              Expected industry expansion through 2028
                            </p>
                          </div>

                          <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/5 space-y-1">
                            <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                              Salary Bracket
                            </span>
                            <p className="text-sm font-extrabold text-emerald-400 truncate">
                              {rec.salaryRange}
                            </p>
                            <p className="text-xs text-slate-400">
                              Competitive placement package
                            </p>
                          </div>
                        </div>

                        {/* Strengths & Missing Skills Side-by-Side */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          {/* Strengths */}
                          <div className="p-5 rounded-2xl bg-emerald-950/20 border border-emerald-500/20 space-y-3">
                            <h4 className="text-xs font-black uppercase tracking-wider text-emerald-400 flex items-center gap-2">
                              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                              Key Candidate Strengths
                            </h4>
                            <div className="space-y-2">
                              {rec.strengths.map((st, sIdx) => (
                                <div
                                  key={sIdx}
                                  className="flex items-start gap-2.5 p-2.5 rounded-xl bg-black/40 border border-emerald-500/10 text-xs font-medium text-slate-200"
                                >
                                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0 mt-0.5" />
                                  <span>{st}</span>
                                </div>
                              ))}
                            </div>
                          </div>

                          {/* Missing Skills */}
                          <div className="p-5 rounded-2xl bg-amber-950/20 border border-amber-500/20 space-y-3">
                            <h4 className="text-xs font-black uppercase tracking-wider text-amber-400 flex items-center gap-2">
                              <AlertTriangle className="w-4 h-4 text-amber-400" />
                              Critical Skills Gap (To Learn)
                            </h4>
                            <div className="space-y-2">
                              {rec.missingSkills.map((ms, mIdx) => (
                                <div
                                  key={mIdx}
                                  className="flex items-start gap-2.5 p-2.5 rounded-xl bg-black/40 border border-amber-500/10 text-xs font-medium text-slate-200"
                                >
                                  <AlertTriangle className="w-3.5 h-3.5 text-amber-400 flex-shrink-0 mt-0.5" />
                                  <span>{ms}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>

                        {/* Quick Action Plan / Recommended Next Steps */}
                        <div className="p-6 rounded-2xl bg-white/[0.02] border border-white/10 space-y-4">
                          <div className="flex items-center justify-between">
                            <h4 className="text-xs font-black uppercase tracking-wider text-slate-300 flex items-center gap-2">
                              <Target className="w-4 h-4 text-primary" />
                              Quick Action Plan & Learning Priority
                            </h4>
                            <span className="text-xs font-bold text-primary">
                              Priority: {rec.learningPriority || "Immediate"}
                            </span>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                            {rec.nextSteps.map((step, stIdx) => (
                              <div
                                key={stIdx}
                                className="p-4 rounded-xl bg-white/[0.03] border border-white/5 space-y-1.5"
                              >
                                <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                                  Milestone {stIdx + 1}
                                </span>
                                <p className="text-xs text-slate-200 font-semibold leading-relaxed">
                                  {step}
                                </p>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* ADVANCED FEATURE DEEP LINK INTEGRATIONS */}
                        <div className="pt-4 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4">
                          <div className="text-xs text-slate-400 font-medium">
                            Ready to accelerate in <strong className="text-white">{rec.careerName}</strong>? Connect directly with our core AI modules:
                          </div>

                          <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
                            {/* 1. View Roadmap -> Connects to Roadmap Generator */}
                            <Link
                              href={`/dashboard/roadmap?goal=${encodeURIComponent(rec.careerName)}`}
                              className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-primary/10 hover:bg-primary text-primary hover:text-[#050816] text-xs font-black border border-primary/30 transition-all duration-200"
                            >
                              <Map className="w-3.5 h-3.5" />
                              View Roadmap
                            </Link>

                            {/* 2. Practice Interview -> Connects to Interview Agent */}
                            <Link
                              href={`/dashboard/interview?role=${encodeURIComponent(rec.careerName)}`}
                              className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-secondary/15 hover:bg-secondary text-purple-300 hover:text-white text-xs font-black border border-secondary/30 transition-all duration-200"
                            >
                              <MessageSquare className="w-3.5 h-3.5" />
                              Practice Interview
                            </Link>

                            {/* 3. Find Jobs -> Connects to Job Match module */}
                            <Link
                              href={`/dashboard/job-match?title=${encodeURIComponent(rec.careerName)}`}
                              className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500 text-emerald-300 hover:text-[#050816] text-xs font-black border border-emerald-500/30 transition-all duration-200"
                            >
                              <Briefcase className="w-3.5 h-3.5" />
                              Find Jobs
                            </Link>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              );
            })}
          </div>
        )}
      </section>

      {/* ========================================================================= */}
      {/* SECTION 3: CAREER COMPARISON CHART */}
      {/* ========================================================================= */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-2xl font-black text-white tracking-tight font-heading flex items-center gap-2">
              <BarChart3 className="w-6 h-6 text-[#38BDF8]" />
              Career Comparison Chart
            </h2>
            <p className="text-xs md:text-sm text-slate-400 font-medium">
              Multi-dimensional benchmark comparing Match Score, Market Demand, and AI Confidence across the top 5 domains.
            </p>
          </div>

          <div className="flex items-center gap-2 p-1 rounded-xl bg-white/[0.04] border border-white/10 w-fit">
            <button
              onClick={() => setActiveTab("comparison")}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                activeTab === "comparison"
                  ? "bg-primary text-[#050816] shadow-sm"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              Side-by-Side Comparison
            </button>
            <button
              onClick={() => setActiveTab("radar")}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                activeTab === "radar"
                  ? "bg-primary text-[#050816] shadow-sm"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              Metric Matrix
            </button>
          </div>
        </div>

        <div className="p-6 md:p-8 rounded-3xl bg-white/[0.03] border border-white/10 backdrop-blur-xl shadow-2xl">
          {activeTab === "comparison" ? (
            <div className="space-y-6">
              {/* Metric Legend */}
              <div className="flex flex-wrap items-center gap-6 text-xs font-bold">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-[#38BDF8]" />
                  <span className="text-slate-300">Match Score (%)</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-[#F59E0B]" />
                  <span className="text-slate-300">Industry Demand Index (%)</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-[#8B5CF6]" />
                  <span className="text-slate-300">Confidence Score (%)</span>
                </div>
              </div>

              {/* Horizontal Multi-Bar Rows */}
              <div className="space-y-6 pt-4">
                {recommendations.slice(0, 5).map((rec, i) => (
                  <div key={i} className="space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-extrabold text-white text-sm">
                        #{i + 1} {rec.careerName}
                      </span>
                      <span className="text-emerald-400 font-bold">
                        {rec.salaryRange}
                      </span>
                    </div>

                    <div className="space-y-1.5">
                      {/* Match Score Bar */}
                      <div className="flex items-center gap-3">
                        <span className="w-20 text-[10px] font-bold text-slate-400 uppercase">
                          Match: {rec.matchScore}%
                        </span>
                        <div className="flex-1 bg-white/5 h-3 rounded-full overflow-hidden">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${rec.matchScore}%` }}
                            transition={{ duration: 0.8, delay: i * 0.1 }}
                            className="bg-[#38BDF8] h-full rounded-full"
                          />
                        </div>
                      </div>

                      {/* Demand Bar */}
                      <div className="flex items-center gap-3">
                        <span className="w-20 text-[10px] font-bold text-slate-400 uppercase">
                          Demand: {rec.industryDemand}%
                        </span>
                        <div className="flex-1 bg-white/5 h-3 rounded-full overflow-hidden">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${rec.industryDemand}%` }}
                            transition={{ duration: 0.8, delay: i * 0.1 + 0.1 }}
                            className="bg-[#F59E0B] h-full rounded-full"
                          />
                        </div>
                      </div>

                      {/* Confidence Bar */}
                      <div className="flex items-center gap-3">
                        <span className="w-20 text-[10px] font-bold text-slate-400 uppercase">
                          Conf: {rec.confidenceScore}%
                        </span>
                        <div className="flex-1 bg-white/5 h-3 rounded-full overflow-hidden">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${rec.confidenceScore}%` }}
                            transition={{ duration: 0.8, delay: i * 0.1 + 0.2 }}
                            className="bg-[#8B5CF6] h-full rounded-full"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            /* Metric Matrix Grid View */
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
              {recommendations.slice(0, 5).map((rec, i) => (
                <div
                  key={i}
                  className="p-5 rounded-2xl bg-white/[0.02] border border-white/5 flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-1">
                    <span className="text-[10px] font-black uppercase text-primary">
                      Rank #{i + 1}
                    </span>
                    <h4 className="text-sm font-bold text-white leading-tight">
                      {rec.careerName}
                    </h4>
                    <p className="text-[11px] text-emerald-400 font-semibold">
                      {rec.salaryRange}
                    </p>
                  </div>

                  <div className="space-y-3 py-2 border-y border-white/5">
                    <div>
                      <div className="flex justify-between text-[10px] font-bold text-slate-400 mb-1">
                        <span>Match</span>
                        <span className="text-white">{rec.matchScore}%</span>
                      </div>
                      <div className="w-full bg-white/10 h-1.5 rounded-full overflow-hidden">
                        <div
                          className="bg-[#38BDF8] h-full"
                          style={{ width: `${rec.matchScore}%` }}
                        />
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between text-[10px] font-bold text-slate-400 mb-1">
                        <span>Demand</span>
                        <span className="text-white">{rec.industryDemand}%</span>
                      </div>
                      <div className="w-full bg-white/10 h-1.5 rounded-full overflow-hidden">
                        <div
                          className="bg-[#F59E0B] h-full"
                          style={{ width: `${rec.industryDemand}%` }}
                        />
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between text-[10px] font-bold text-slate-400 mb-1">
                        <span>Confidence</span>
                        <span className="text-white">{rec.confidenceScore}%</span>
                      </div>
                      <div className="w-full bg-white/10 h-1.5 rounded-full overflow-hidden">
                        <div
                          className="bg-[#8B5CF6] h-full"
                          style={{ width: `${rec.confidenceScore}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  <Link
                    href={`/dashboard/roadmap?goal=${encodeURIComponent(rec.careerName)}`}
                    className="w-full py-2 rounded-xl bg-white/5 hover:bg-primary/20 hover:text-primary text-[11px] font-bold text-slate-300 text-center transition-all border border-white/5 block"
                  >
                    Generate Roadmap
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ========================================================================= */}
      {/* SECTION 4: SKILLS GAP ANALYSIS */}
      {/* ========================================================================= */}
      <section className="space-y-6">
        <div className="space-y-1">
          <h2 className="text-2xl font-black text-white tracking-tight font-heading flex items-center gap-2">
            <ShieldCheck className="w-6 h-6 text-emerald-400" />
            Skills Gap Analysis
          </h2>
          <p className="text-xs md:text-sm text-slate-400 font-medium">
            Interactive comparative audit between your acquired resume competencies and missing domain prerequisites.
          </p>
        </div>

        {/* Domain Selection Tabs */}
        <div className="flex flex-wrap gap-2">
          {recommendations.slice(0, 5).map((rec, i) => (
            <button
              key={i}
              onClick={() => setSelectedDomainFilter(rec.careerName)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all border ${
                selectedDomainFilter === rec.careerName
                  ? "bg-primary text-[#050816] border-primary shadow-lg shadow-primary/20"
                  : "bg-white/[0.03] text-slate-300 border-white/10 hover:border-white/20 hover:bg-white/[0.06]"
              }`}
            >
              #{i + 1} {rec.careerName} ({rec.matchScore}%)
            </button>
          ))}
        </div>

        {activeRec && (
          <div className="p-6 md:p-8 rounded-3xl bg-white/[0.03] border border-white/10 backdrop-blur-xl shadow-2xl space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/10">
              <div>
                <span className="text-[10px] font-black uppercase text-primary tracking-widest">
                  Target Domain Deep Dive
                </span>
                <h3 className="text-2xl font-extrabold text-white">
                  {activeRec.careerName}
                </h3>
              </div>
              <div className="flex items-center gap-3">
                <div className="px-3 py-1 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-bold">
                  {activeRec.matchScore}% Compatibility
                </div>
                <div className="px-3 py-1 rounded-xl bg-purple-500/15 border border-purple-500/30 text-purple-300 text-xs font-bold">
                  {activeRec.salaryRange}
                </div>
              </div>
            </div>

            {/* Strengths vs Missing Skills Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="p-5 rounded-2xl bg-emerald-950/20 border border-emerald-500/20 space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-black uppercase tracking-wider text-emerald-400 flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4" />
                    Verified Acquired Skills
                  </h4>
                  <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                    {activeRec.strengths.length} Detected
                  </span>
                </div>
                <div className="space-y-2">
                  {activeRec.strengths.map((s, idx) => (
                    <div
                      key={idx}
                      className="p-3 rounded-xl bg-black/40 border border-emerald-500/15 text-xs text-slate-200 flex items-start gap-2.5 font-medium"
                    >
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="font-bold text-white">{s}</p>
                        <p className="text-[11px] text-slate-400 mt-0.5">
                          Validated in resume profile & projects
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="p-5 rounded-2xl bg-amber-950/20 border border-amber-500/20 space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-black uppercase tracking-wider text-amber-400 flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4" />
                    Missing Skills & Tools (Gap)
                  </h4>
                  <span className="text-[10px] font-bold text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded-full border border-amber-500/20">
                    {activeRec.missingSkills.length} Identified
                  </span>
                </div>
                <div className="space-y-2">
                  {activeRec.missingSkills.map((m, idx) => (
                    <div
                      key={idx}
                      className="p-3 rounded-xl bg-black/40 border border-amber-500/15 text-xs text-slate-200 flex items-start gap-2.5 font-medium"
                    >
                      <AlertTriangle className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="font-bold text-white">{m}</p>
                        <p className="text-[11px] text-slate-400 mt-0.5">
                          High-leverage technical prerequisite for Tier-1 placements
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* ========================================================================= */}
      {/* SECTION 5: LEARNING RECOMMENDATIONS & QUICK ACTION PLAN */}
      {/* ========================================================================= */}
      <section className="space-y-6">
        <div className="space-y-1">
          <h2 className="text-2xl font-black text-white tracking-tight font-heading flex items-center gap-2">
            <BookOpen className="w-6 h-6 text-purple-400" />
            Learning Recommendations & Quick Action Plan
          </h2>
          <p className="text-xs md:text-sm text-slate-400 font-medium">
            Personalized tactical execution blueprint designed to close your skill gaps and fast-track candidate readiness.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {recommendations.slice(0, 3).map((rec, i) => (
            <div
              key={i}
              className="rounded-3xl p-6 bg-white/[0.03] border border-white/10 backdrop-blur-xl flex flex-col justify-between space-y-6 hover:border-white/20 transition-all"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider">
                    Track #{i + 1}
                  </span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-primary/10 text-primary border border-primary/20">
                    {rec.matchScore}% Match
                  </span>
                </div>

                <div>
                  <h3 className="text-xl font-bold text-white font-heading">
                    {rec.careerName}
                  </h3>
                  <p className="text-xs text-slate-400 mt-1">
                    Priority: <strong className="text-white">{rec.learningPriority || "Immediate"}</strong>
                  </p>
                </div>

                <div className="space-y-2 pt-2 border-t border-white/5">
                  <span className="text-[10px] font-bold uppercase text-slate-400 tracking-wider">
                    Target Next Steps
                  </span>
                  <div className="space-y-2">
                    {rec.nextSteps.map((step, sIdx) => (
                      <div
                        key={sIdx}
                        className="p-3 rounded-xl bg-white/[0.02] border border-white/5 text-xs text-slate-200 flex items-start gap-2"
                      >
                        <Zap className="w-3.5 h-3.5 text-primary flex-shrink-0 mt-0.5" />
                        <span className="font-medium">{step}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-4 border-t border-white/10 space-y-2">
                <Link
                  href={`/dashboard/roadmap?goal=${encodeURIComponent(rec.careerName)}`}
                  className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-primary text-[#050816] text-xs font-bold hover:bg-[#22D3EE] transition-all shadow-md shadow-primary/20"
                >
                  <Map className="w-3.5 h-3.5" />
                  Launch Personalized Roadmap
                </Link>

                <Link
                  href={`/dashboard/interview?role=${encodeURIComponent(rec.careerName)}`}
                  className="w-full inline-flex items-center justify-center gap-2 py-2 px-4 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] text-slate-300 hover:text-white text-xs font-bold border border-white/10 transition-all"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  Start Mock Interview
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
