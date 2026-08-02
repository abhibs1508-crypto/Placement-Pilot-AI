"use client";

import React from "react";
import Link from "next/link";
import {
  FileText,
  Briefcase,
  Map,
  MessageSquare,
  TrendingUp,
  Building,
  ArrowRight,
  Shield,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function Home() {
  const features = [
    {
      icon: <FileText className="w-6 h-6 text-primary" />,
      title: "Resume Analysis",
      description:
        "Upload your resume and get an instant AI-powered scoring, format suggestions, and tailored feedback to beat the ATS.",
    },
    {
      icon: <Briefcase className="w-6 h-6 text-secondary" />,
      title: "Job Match Engine",
      description:
        "Our engine parses job descriptions and compares them with your profile to calculate your matching percentage and skill gaps.",
    },
    {
      icon: <Map className="w-6 h-6 text-success" />,
      title: "AI Roadmaps",
      description:
        "Receive highly personalized learning roadmaps complete with curated articles, videos, and exercises to prepare for targeted roles.",
    },
    {
      icon: <MessageSquare className="w-6 h-6 text-warning" />,
      title: "Mock Interviews",
      description:
        "Practice with our specialized, conversational AI interviewer. Receive real-time grading, behavioral feedback, and corrections.",
    },
    {
      icon: <TrendingUp className="w-6 h-6 text-primary" />,
      title: "Placement Readiness Tracking",
      description:
        "Visualize your preparation metrics across different topics with interactive dashboards, tracking your trend toward placement.",
    },
    {
      icon: <Building className="w-6 h-6 text-secondary" />,
      title: "Company Knowledge Hub",
      description:
        "Access crowd-sourced interview experiences, salary insights, and specific test patterns of top tech recruiters.",
    },
  ];

  return (
    <div className="flex-1 flex flex-col bg-background text-foreground">
      {/* Header / Navigation */}
      <header className="sticky top-0 z-40 w-full border-b border-border bg-background/85 backdrop-blur-md">
        <div className="container mx-auto max-w-7xl flex h-16 items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2">
            <div className="bg-primary/10 p-2 rounded-lg">
              <Sparkles className="w-6 h-6 text-primary animate-pulse" />
            </div>
            <span className="font-heading font-bold text-xl tracking-tight bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
              PlacementPilot AI
            </span>
          </div>
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
            <a href="#features" className="hover:text-primary transition-colors">Features</a>
            <a href="#architecture" className="hover:text-primary transition-colors">Architecture</a>
            <a href="#standards" className="hover:text-primary transition-colors">Standards</a>
          </nav>
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="sm" asChild>
              <Link href="/login">Sign In</Link>
            </Button>
            <Button size="sm" variant="secondary" asChild>
              <Link href="/register" className="flex items-center gap-1">
                Get Started <ArrowRight className="w-4 h-4" />
              </Link>
            </Button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-20 pb-16 md:pt-32 md:pb-24">
        {/* Decorative background grid */}
        <div className="absolute inset-0 -z-10 bg-[linear-gradient(to_right,#f1f5f9_1px,transparent_1px),linear-gradient(to_bottom,#f1f5f9_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] dark:bg-[linear-gradient(to_right,#1e293b_1px,transparent_1px),linear-gradient(to_bottom,#1e293b_1px,transparent_1px)] opacity-50" />

        <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-semibold mb-6">
            <Sparkles className="w-3.5 h-3.5" />
            Phase 1 Sprint 1 Foundation Setup Complete
          </div>
          <h1 className="font-heading text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight max-w-4xl mx-auto leading-tight">
            Navigate Your Career Journey with{" "}
            <span className="bg-gradient-to-r from-primary via-secondary to-secondary bg-clip-text text-transparent">
              Precision Intelligence
            </span>
          </h1>
          <p className="mt-6 text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto">
            A production-ready foundation for the ultimate AI-powered placement preparation platform. Scalable folder structures, strict TypeScript rules, and a premium design system.
          </p>
          <div className="mt-10 flex flex-col sm:flex-row gap-4 justify-center">
            <Button variant="default" size="lg" asChild>
              <Link href="/dashboard" className="flex items-center gap-2">
                Explore Dashboard <ArrowRight className="w-5 h-5" />
              </Link>
            </Button>
            <Button variant="outline" size="lg" asChild>
              <a href="#features">Learn More</a>
            </Button>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section id="features" className="py-16 md:py-24 border-t border-border/50 bg-muted/30">
        <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="font-heading text-3xl font-bold tracking-tight">
              Designed for End-to-End Placement Success
            </h2>
            <p className="mt-4 text-muted-foreground">
              PlacementPilot AI targets the critical hurdles students face during training, recruitment runs, and final offers.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, idx) => (
              <Card key={idx} className="hover:-translate-y-1 hover:border-primary/20 transition-all duration-300">
                <CardHeader className="pb-3">
                  <div className="w-12 h-12 rounded-lg bg-background flex items-center justify-center border border-border shadow-sm mb-4">
                    {feature.icon}
                  </div>
                  <CardTitle className="text-lg">{feature.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-sm leading-relaxed text-muted-foreground">
                    {feature.description}
                  </CardDescription>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Design System & Tech Stack Showcase */}
      <section className="py-16 md:py-24 border-t border-border/50">
        <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="font-heading text-3xl font-bold tracking-tight">
                UI Design System Implementation
              </h2>
              <p className="mt-4 text-muted-foreground">
                PlacementPilot AI utilizes a tailored color palette, modern typography hierarchy, and flexible reusable components that adjust dynamically to dark/light environments.
              </p>
              <div className="mt-8 space-y-6">
                <div>
                  <h4 className="text-sm font-semibold mb-2 text-muted-foreground uppercase tracking-wider">Brand Palette</h4>
                  <div className="grid grid-cols-5 gap-2 text-center text-xs text-white font-mono">
                    <div className="bg-primary p-3 rounded-lg shadow-sm">
                      <span className="block font-bold">Primary</span>
                      #2563EB
                    </div>
                    <div className="bg-secondary p-3 rounded-lg shadow-sm">
                      <span className="block font-bold">Secondary</span>
                      #7C3AED
                    </div>
                    <div className="bg-success p-3 rounded-lg shadow-sm">
                      <span className="block font-bold">Success</span>
                      #10B981
                    </div>
                    <div className="bg-warning p-3 rounded-lg shadow-sm text-foreground">
                      <span className="block font-bold">Warning</span>
                      #F59E0B
                    </div>
                    <div className="bg-danger p-3 rounded-lg shadow-sm">
                      <span className="block font-bold">Danger</span>
                      #EF4444
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="text-sm font-semibold mb-2 text-muted-foreground uppercase tracking-wider">Typography</h4>
                  <div className="flex gap-4">
                    <div className="border border-border p-3 rounded-lg flex-1">
                      <span className="block font-heading text-lg font-semibold">Poppins</span>
                      <span className="text-xs text-muted-foreground">Used for headings & landing features</span>
                    </div>
                    <div className="border border-border p-3 rounded-lg flex-1">
                      <span className="block font-sans text-lg font-medium">Inter</span>
                      <span className="text-xs text-muted-foreground">Used for paragraphs & dashboard data</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="bg-muted/40 border border-border p-8 rounded-2xl">
              <h3 className="font-heading text-xl font-bold mb-4 flex items-center gap-2">
                <Shield className="w-5 h-5 text-secondary" />
                Enterprise Architecture Overview
              </h3>
              <ul className="space-y-4 text-sm text-muted-foreground">
                <li className="flex items-start gap-2.5">
                  <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-secondary/10 text-xs font-semibold text-secondary mt-0.5">1</span>
                  <span><strong>Framework:</strong> Next.js 15 App Router & React 19 for modern routing features and component structures.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-secondary/10 text-xs font-semibold text-secondary mt-0.5">2</span>
                  <span><strong>Database Mapping:</strong> Prisma ORM integrated with MySQL configurations, securing connection limits via singletons.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-secondary/10 text-xs font-semibold text-secondary mt-0.5">3</span>
                  <span><strong>Modular UI Components:</strong> Decoupled UI components (Buttons, Cards, Inputs, Selects) utilizing dynamic classes with tailwind-merge.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-secondary/10 text-xs font-semibold text-secondary mt-0.5">4</span>
                  <span><strong>API Architecture:</strong> Scalable path conventions supporting API versioning (`src/app/api/v1/`) and Server Actions.</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto border-t border-border/80 bg-background py-8">
        <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center text-sm text-muted-foreground">
          <p>© {new Date().getFullYear()} PlacementPilot AI. All rights reserved.</p>
          <p className="mt-2 text-xs">Phase 1 Sprint 1 - Core Project Setup Foundation</p>
        </div>
      </footer>
    </div>
  );
}
