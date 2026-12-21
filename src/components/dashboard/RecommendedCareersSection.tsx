"use client";

import React, { useState, useEffect } from "react";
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
  ChevronRight,
  RefreshCw,
  Layers,
} from "lucide-react";
import { CareerRecommendationItem } from "@/types/careerRecommendation";
import { getCareerRecommendationsAction, generateCareerRecommendationsAction } from "@/lib/actions/careerRecommendation";

interface RecommendedCareersSectionProps {
  initialRecommendations?: CareerRecommendationItem[];
}

export function RecommendedCareersSection({
  initialRecommendations = [],
}: RecommendedCareersSectionProps) {
  const [recommendations, setRecommendations] =
    useState<CareerRecommendationItem[]>(initialRecommendations);
  const [loading, setLoading] = useState(initialRecommendations.length === 0);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (initialRecommendations.length === 0) {
      fetchRecommendations();
    }
  }, [initialRecommendations.length]);

  const fetchRecommendations = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await getCareerRecommendationsAction();
      if (res.success && res.data) {
        setRecommendations(res.data);
      } else if (res.error) {
        setError(res.error);
      }
    } catch (err: any) {
      setError(err.message || "Failed to load career recommendations.");
    } finally {
      setLoading(false);
    }
  };

  const handleRegenerate = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsGenerating(true);
    setError(null);
    try {
      const res = await generateCareerRecommendationsAction();
      if (res.success && res.data) {
        setRecommendations(res.data);
      } else if (res.error) {
        setError(res.error);
      }
    } catch (err: any) {
      setError(err.message || "Failed to regenerate recommendations.");
    } finally {
      setIsGenerating(false);
    }
  };

  const topCareer = recommendations[0];
  const topMatchScore = topCareer ? topCareer.matchScore : 0;
  const topDemand = topCareer ? topCareer.industryDemand : 0;

  // Render score circle helper
  const renderCircularProgress = (score: number, size = 64, strokeWidth = 5) => {
    const radius = (size - strokeWidth) / 2;
    const circumference = 2 * Math.PI * radius;
    const strokeDashoffset = circumference - (score / 100) * circumference;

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
            strokeWidth={strokeWidth}
            fill="transparent"
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke={strokeColor}
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            fill="transparent"
            className="transition-all duration-1000 ease-out"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="text-sm font-extrabold text-white tracking-tight leading-none">
            {score}%
          </span>
          <span className="text-[9px] font-semibold text-slate-400 uppercase tracking-wider">
            Match
          </span>
        </div>
      </div>
    );
  };

  return (
    <section className="space-y-6">
      {/* Section Header with Quick Stats */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-2xl bg-gradient-to-r from-blue-950/40 via-purple-950/20 to-slate-900/40 border border-white/10 backdrop-blur-xl shadow-2xl relative overflow-hidden">
        <div className="absolute -top-12 -right-12 w-48 h-48 bg-primary/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-12 -left-12 w-48 h-48 bg-secondary/10 rounded-full blur-3xl pointer-events-none" />

        <div className="space-y-2 z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-bold tracking-wide">
            <Sparkles className="w-3.5 h-3.5 animate-pulse text-[#38BDF8]" />
            AI Career Recommendations Engine
          </div>
          <h2 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight font-heading flex items-center gap-3">
            Recommended Careers
          </h2>
          <p className="text-xs md:text-sm text-slate-400 max-w-xl font-medium">
            Intelligently derived from your resume skills, projects, tools, frameworks, and ATS analysis results.
          </p>
        </div>

        {/* Top Career / Match Score / Career Demand Banner */}
        <div className="flex flex-wrap items-center gap-3 md:gap-4 z-10">
          {topCareer && (
            <div className="flex items-center gap-3 px-4 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 backdrop-blur-md">
              <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                <Compass className="w-4 h-4" />
              </div>
              <div>
                <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                  Top Career
                </p>
                <p className="text-xs md:text-sm font-extrabold text-white truncate max-w-[140px]">
                  {topCareer.careerName}
                </p>
              </div>
            </div>
          )}

          {topCareer && (
            <div className="flex items-center gap-3 px-4 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 backdrop-blur-md">
              <div className="p-2 rounded-lg bg-sky-500/10 text-sky-400 border border-sky-500/20">
                <TrendingUp className="w-4 h-4" />
              </div>
              <div>
                <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                  Match Score
                </p>
                <p className="text-xs md:text-sm font-extrabold text-sky-400">
                  {topMatchScore}%
                </p>
              </div>
            </div>
          )}

          {topCareer && (
            <div className="flex items-center gap-3 px-4 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 backdrop-blur-md">
              <div className="p-2 rounded-lg bg-purple-500/10 text-purple-400 border border-purple-500/20">
                <Flame className="w-4 h-4" />
              </div>
              <div>
                <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                  Career Demand
                </p>
                <p className="text-xs md:text-sm font-extrabold text-purple-400">
                  {topDemand}% Index
                </p>
              </div>
            </div>
          )}

          <div className="flex items-center gap-2">
            <button
              onClick={handleRegenerate}
              disabled={isGenerating}
              className="inline-flex items-center justify-center p-2.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] text-slate-300 hover:text-white border border-white/10 transition-all duration-200 disabled:opacity-50"
              title="Re-run AI evaluation"
            >
              <RefreshCw className={`w-4 h-4 ${isGenerating ? "animate-spin text-primary" : ""}`} />
            </button>

            <Link
              href="/career-recommendations"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-primary text-[#050816] font-bold text-xs hover:bg-[#22D3EE] transition-all duration-200 shadow-lg shadow-primary/20"
            >
              Full Analysis
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>

      {/* Error state */}
      {error && (
        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
          <button
            onClick={fetchRecommendations}
            className="text-xs font-bold underline hover:text-white"
          >
            Retry
          </button>
        </div>
      )}

      {/* Loading State */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
          {[1, 2, 3, 4, 5].map((i) => (
            <div
              key={i}
              className="h-72 rounded-2xl bg-white/[0.02] border border-white/5 animate-pulse p-5 flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="w-20 h-4 bg-white/10 rounded" />
                <div className="w-32 h-6 bg-white/10 rounded" />
                <div className="w-full h-12 bg-white/5 rounded" />
              </div>
              <div className="w-full h-10 bg-white/10 rounded-xl" />
            </div>
          ))}
        </div>
      ) : recommendations.length === 0 ? (
        /* Empty State */
        <div className="text-center py-12 px-6 rounded-2xl bg-white/[0.02] border border-white/10 backdrop-blur-md space-y-4">
          <div className="w-12 h-12 mx-auto rounded-full bg-primary/10 text-primary flex items-center justify-center border border-primary/20">
            <Compass className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <h4 className="text-base font-bold text-white">No Career Recommendations Yet</h4>
            <p className="text-xs text-slate-400 max-w-md mx-auto font-medium">
              Upload and analyze your resume to automatically generate your personalized top 5 career recommendations.
            </p>
          </div>
          <div className="flex items-center justify-center gap-3 pt-2">
            <Link
              href="/dashboard/resume"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-primary text-[#050816] text-xs font-bold hover:bg-[#22D3EE] transition-all shadow-md shadow-primary/20"
            >
              Go to Resume Scanner
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <button
              onClick={handleRegenerate}
              disabled={isGenerating}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/[0.05] border border-white/10 text-xs font-bold text-white hover:bg-white/10 transition-all"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isGenerating ? "animate-spin" : ""}`} />
              Run AI Engine
            </button>
          </div>
        </div>
      ) : (
        /* Top 5 Clickable Career Cards */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
          {recommendations.slice(0, 5).map((rec, index) => {
            const isTop = index === 0;

            return (
              <motion.div
                key={rec.id || rec.careerName || index}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: index * 0.08 }}
                className={`group relative rounded-2xl p-5 backdrop-blur-xl border transition-all duration-300 flex flex-col justify-between cursor-pointer ${
                  isTop
                    ? "bg-gradient-to-b from-blue-950/40 via-slate-900/40 to-[#050816]/90 border-[#38BDF8]/40 shadow-xl shadow-sky-500/10 hover:border-[#38BDF8]"
                    : "bg-white/[0.03] border-white/10 hover:border-white/25 hover:bg-white/[0.05]"
                }`}
              >
                {/* Glow pill for top match */}
                {isTop && (
                  <div className="absolute -top-2.5 right-4 px-2.5 py-0.5 rounded-full bg-gradient-to-r from-emerald-500 to-sky-500 text-[9px] font-black tracking-wider uppercase text-black shadow-md shadow-emerald-500/20">
                    #1 Top Match
                  </div>
                )}

                <div className="space-y-4">
                  {/* Header: Score & Career Domain */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1 min-w-0">
                      <span className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400">
                        Rank #{index + 1}
                      </span>
                      <h4 className="text-base font-bold text-white group-hover:text-primary transition-colors leading-snug truncate" title={rec.careerName}>
                        {rec.careerName}
                      </h4>
                      <p className="text-[11px] text-slate-400 font-medium line-clamp-2 leading-relaxed">
                        {rec.reason}
                      </p>
                    </div>
                    {renderCircularProgress(rec.matchScore, 56, 4)}
                  </div>

                  {/* Badges / Metrics Row */}
                  <div className="grid grid-cols-2 gap-2 pt-2 border-t border-white/5">
                    <div className="p-2 rounded-xl bg-white/[0.02] border border-white/5">
                      <div className="flex items-center gap-1 text-[10px] text-slate-400 font-semibold uppercase">
                        <Flame className="w-3 h-3 text-amber-400" />
                        Demand
                      </div>
                      <p className="text-xs font-bold text-white mt-0.5">
                        {rec.industryDemand}%
                      </p>
                    </div>

                    <div className="p-2 rounded-xl bg-white/[0.02] border border-white/5">
                      <div className="flex items-center gap-1 text-[10px] text-slate-400 font-semibold uppercase">
                        <DollarSign className="w-3 h-3 text-emerald-400" />
                        Salary
                      </div>
                      <p className="text-[11px] font-bold text-emerald-400 truncate mt-0.5" title={rec.salaryRange}>
                        {rec.salaryRange.split("(")[0].trim()}
                      </p>
                    </div>
                  </div>

                  {/* Strengths & Missing Skills Preview */}
                  <div className="space-y-2">
                    {rec.strengths && rec.strengths.length > 0 && (
                      <div className="space-y-1">
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3 text-emerald-400" /> Top Strength
                        </p>
                        <p className="text-[11px] text-slate-300 font-medium truncate bg-white/[0.02] px-2 py-1 rounded-lg border border-white/5">
                          {rec.strengths[0]}
                        </p>
                      </div>
                    )}

                    {rec.missingSkills && rec.missingSkills.length > 0 && (
                      <div className="space-y-1">
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                          <AlertTriangle className="w-3 h-3 text-amber-400" /> Skill To Learn
                        </p>
                        <p className="text-[11px] text-slate-300 font-medium truncate bg-white/[0.02] px-2 py-1 rounded-lg border border-white/5">
                          {rec.missingSkills[0]}
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Card Action Buttons (Direct Deep Links) */}
                <div className="pt-4 mt-3 border-t border-white/10 space-y-2">
                  <div className="grid grid-cols-3 gap-1.5">
                    <Link
                      href={`/dashboard/roadmap?goal=${encodeURIComponent(rec.careerName)}`}
                      className="inline-flex items-center justify-center gap-1 py-1.5 px-2 rounded-lg bg-white/[0.04] hover:bg-primary/20 hover:text-primary text-[10px] font-bold text-slate-300 transition-all border border-white/5"
                      title="Generate personalized roadmap for this career"
                    >
                      <Map className="w-3 h-3" />
                      Roadmap
                    </Link>

                    <Link
                      href={`/dashboard/interview?role=${encodeURIComponent(rec.careerName)}`}
                      className="inline-flex items-center justify-center gap-1 py-1.5 px-2 rounded-lg bg-white/[0.04] hover:bg-secondary/20 hover:text-purple-300 text-[10px] font-bold text-slate-300 transition-all border border-white/5"
                      title="Practice AI mock interview for this domain"
                    >
                      <MessageSquare className="w-3 h-3" />
                      Interview
                    </Link>

                    <Link
                      href={`/dashboard/job-match?title=${encodeURIComponent(rec.careerName)}`}
                      className="inline-flex items-center justify-center gap-1 py-1.5 px-2 rounded-lg bg-white/[0.04] hover:bg-emerald-500/20 hover:text-emerald-300 text-[10px] font-bold text-slate-300 transition-all border border-white/5"
                      title="Find matching jobs"
                    >
                      <Briefcase className="w-3 h-3" />
                      Jobs
                    </Link>
                  </div>

                  <Link
                    href={`/career-recommendations#domain-${index}`}
                    className="w-full flex items-center justify-between px-3 py-1.5 rounded-lg bg-white/[0.02] hover:bg-white/[0.06] text-[11px] font-bold text-slate-300 hover:text-white transition-all border border-white/5"
                  >
                    <span>View In-Depth Breakdown</span>
                    <ArrowRight className="w-3 h-3 text-primary group-hover:translate-x-0.5 transition-transform" />
                  </Link>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </section>
  );
}
