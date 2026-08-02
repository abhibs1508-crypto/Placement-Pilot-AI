"use client";

import React from "react";
import { Navbar } from "@/components/landing/Navbar";
import { HeroSection } from "@/components/landing/HeroSection";
import { CareerStorySection } from "@/components/landing/CareerStorySection";
import { BentoGridSection } from "@/components/landing/BentoGridSection";
import { MetricWallSection } from "@/components/landing/MetricWallSection";
import { LiveProductPreviewSection } from "@/components/landing/LiveProductPreviewSection";
import { DreamCompanySection } from "@/components/landing/DreamCompanySection";
import { RoadmapExperienceSection } from "@/components/landing/RoadmapExperienceSection";
import { AIInterviewExperienceSection } from "@/components/landing/AIInterviewExperienceSection";
import { CommunitySection } from "@/components/landing/CommunitySection";
import { TestimonialsSection } from "@/components/landing/TestimonialsSection";
import { FaqSection } from "@/components/landing/FaqSection";
import { FinalCtaSection } from "@/components/landing/FinalCtaSection";
import { Footer } from "@/components/landing/Footer";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-[#050816] text-[#F8FAFC] selection:bg-[#38BDF8] selection:text-[#050816] overflow-x-hidden font-sans relative">
      {/* 1. Ultra Luxury Navbar */}
      <Navbar />

      <main>
        {/* SECTION 1: Immersive Hero + 3D Space Particles + 3D Floating Dashboard */}
        <HeroSection />

        {/* SECTION 2: Career Transformation 7-Chapter Story */}
        <CareerStorySection />

        {/* SECTION 3: Apple Style Bento Grid Features */}
        <BentoGridSection />

        {/* SECTION 4: 3D Metric Wall */}
        <MetricWallSection />

        {/* SECTION 5: Live Product Software Preview */}
        <LiveProductPreviewSection />

        {/* SECTION 6: Dream Company Readiness Experience */}
        <DreamCompanySection />

        {/* SECTION 7: Roadmap.sh Skill Tree Experience */}
        <RoadmapExperienceSection />

        {/* SECTION 8: Multilingual AI Voice & Transcript Interview Studio */}
        <AIInterviewExperienceSection />

        {/* SECTION 9: Community & XP Leaderboard */}
        <CommunitySection />

        {/* SECTION 10: Glass Carousel Testimonials */}
        <TestimonialsSection />

        {/* SECTION 11: Neo-Futuristic FAQ Accordion */}
        <FaqSection />

        {/* SECTION 12: Massive Final Light Burst CTA */}
        <FinalCtaSection />
      </main>

      {/* 13. Unicorn Startup Footer */}
      <Footer />
    </div>
  );
}
