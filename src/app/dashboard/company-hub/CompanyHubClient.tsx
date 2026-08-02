"use client";

import React, { useState } from "react";
import {
  Building2,
  Search,
  BookOpen,
  HelpCircle,
  Code,
  Layers,
  ChevronRight
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

interface CompanyHubClientProps {
  initialData: any;
}

export default function CompanyHubClient({ initialData }: CompanyHubClientProps) {
  const [searchQuery, setSearchQuery] = useState("");

  const knowledgeHub = initialData?.companyKnowledgeHub || [];

  const filteredCompanies = knowledgeHub.filter((c: any) =>
    c.companyName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.overview.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getDifficultyBadge = (diff: string) => {
    if (diff === "Very Hard" || diff === "Hard") return "bg-rose-500/10 text-rose-600 border-rose-200 dark:border-rose-900/40";
    if (diff === "Medium") return "bg-amber-500/10 text-amber-600 border-amber-200 dark:border-amber-900/40";
    return "bg-emerald-500/10 text-emerald-600 border-emerald-200 dark:border-emerald-900/40";
  };

  return (
    <div className="space-y-6">
      
      {/* Search Header */}
      <Card className="border border-border/60 shadow-xs">
        <CardContent className="p-4 flex items-center gap-3">
          <Search className="w-4.5 h-4.5 text-muted-foreground shrink-0" />
          <input
            type="text"
            placeholder="Search company pages (e.g. Google, Amazon, Microsoft, Infosys)..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="flex-grow bg-transparent border-none text-xs outline-hidden placeholder:text-muted-foreground"
          />
        </CardContent>
      </Card>

      {/* Company Knowledge Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6" style={{ contentVisibility: "auto" }}>
        {filteredCompanies.map((c: any, idx: number) => (
          <Card key={idx} className="border border-border/60 shadow-xs flex flex-col justify-between hover:border-primary/50 transition-all duration-200">
            <CardHeader className="pb-3 border-b border-border/40">
              <div className="flex items-center justify-between gap-2">
                <CardTitle className="text-base font-bold flex items-center gap-2">
                  <Building2 className="w-5 h-5 text-primary" /> {c.companyName}
                </CardTitle>
                <span className={`px-2 py-0.5 rounded text-[9px] font-bold border ${getDifficultyBadge(c.typicalDifficulty)}`}>
                  {c.typicalDifficulty} Difficulty
                </span>
              </div>
              <CardDescription className="text-xs italic leading-relaxed mt-1">
                "{c.overview}"
              </CardDescription>
            </CardHeader>

            <CardContent className="pt-4 space-y-4 text-xs">
              
              {/* Role Types */}
              <div className="space-y-1">
                <span className="text-[9px] font-bold uppercase tracking-wider text-muted-foreground block">
                  Target Roles
                </span>
                <div className="flex flex-wrap gap-1">
                  {c.roleTypes?.map((r: string, rIdx: number) => (
                    <span key={rIdx} className="bg-muted px-2 py-0.5 rounded text-[10px] font-medium border border-border/30">
                      {r}
                    </span>
                  ))}
                </div>
              </div>

              {/* Interview Process Rounds */}
              <div className="space-y-1">
                <span className="text-[9px] font-bold uppercase tracking-wider text-muted-foreground block flex items-center gap-1">
                  <Layers className="w-3 h-3 text-primary" /> Interview Process Stages
                </span>
                <div className="flex flex-wrap items-center gap-1.5 text-[10px] text-slate-700 dark:text-slate-300 font-semibold">
                  {c.interviewRounds?.map((round: string, rdIdx: number) => (
                    <React.Fragment key={rdIdx}>
                      <span className="bg-primary/10 text-primary px-2 py-0.5 rounded border border-primary/20">
                        {round}
                      </span>
                      {rdIdx < c.interviewRounds.length - 1 && <ChevronRight className="w-3 h-3 text-muted-foreground shrink-0" />}
                    </React.Fragment>
                  ))}
                </div>
              </div>

              {/* Expected Topics */}
              <div className="space-y-1">
                <span className="text-[9px] font-bold uppercase tracking-wider text-muted-foreground block flex items-center gap-1">
                  <Code className="w-3 h-3 text-primary" /> Frequently Tested Topics
                </span>
                <div className="flex flex-wrap gap-1">
                  {c.expectedTopics?.map((t: string, tIdx: number) => (
                    <span key={tIdx} className="bg-muted/70 px-1.5 py-0.5 rounded text-[9px] font-medium text-slate-700 dark:text-slate-300">
                      {t}
                    </span>
                  ))}
                </div>
              </div>

              {/* Prep Strategy */}
              <div className="p-3 bg-muted/20 border border-border/30 rounded text-[11px] leading-relaxed text-muted-foreground font-medium italic">
                💡 <strong>Prep Tip:</strong> {c.preparationStrategy}
              </div>

            </CardContent>
          </Card>
        ))}
      </div>

    </div>
  );
}
