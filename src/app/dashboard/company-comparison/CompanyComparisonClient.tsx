"use client";

import React, { useState } from "react";
import {
  Swords,
  Loader2,
  AlertTriangle,
  Award,
  DollarSign,
  Clock,
  Code
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { compareCompaniesAction } from "@/lib/actions/companyIntelligence";

export default function CompanyComparisonClient() {
  const companyList = [
    "Google", "Microsoft", "Amazon", "Adobe", "Salesforce",
    "Oracle", "Meta", "TCS", "Infosys", "Accenture"
  ];

  const [companyA, setCompanyA] = useState("Google");
  const [companyB, setCompanyB] = useState("Microsoft");
  const [comparison, setComparison] = useState<any | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleRunBattle = async (e: React.FormEvent) => {
    e.preventDefault();
    if (companyA === companyB) {
      setError("Please select two different companies to compare.");
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const result = await compareCompaniesAction(companyA, companyB);
      if (result.success && result.data) {
        setComparison(result.data);
      } else {
        setError(result.error || "Failed to compare companies.");
      }
    } catch (err: any) {
      setError(err.message || "Failed to trigger battle comparison.");
    } finally {
      setIsLoading(false);
    }
  };

  const comp = comparison?.comparison || null;

  return (
    <div className="space-y-8">
      
      {/* Selection Card */}
      <Card className="border border-border/60 shadow-xs">
        <CardHeader className="pb-4">
          <CardTitle className="text-base font-bold flex items-center gap-2">
            <Swords className="w-5 h-5 text-primary" /> Company Battle Mode
          </CardTitle>
          <CardDescription className="text-xs">
            Select two tech recruiters for a direct side-by-side readiness and salary comparison
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleRunBattle} className="flex flex-col sm:flex-row gap-4 items-end">
            
            <div className="space-y-1.5 flex-grow">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                Company A
              </label>
              <select
                value={companyA}
                onChange={(e) => setCompanyA(e.target.value)}
                className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-xs shadow-xs focus-visible:outline-hidden focus-visible:ring-1 focus-visible:ring-ring"
                disabled={isLoading}
              >
                {companyList.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>

            <div className="flex items-center justify-center font-black text-xs text-muted-foreground px-2 py-2">
              VS
            </div>

            <div className="space-y-1.5 flex-grow">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                Company B
              </label>
              <select
                value={companyB}
                onChange={(e) => setCompanyB(e.target.value)}
                className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-xs shadow-xs focus-visible:outline-hidden focus-visible:ring-1 focus-visible:ring-ring"
                disabled={isLoading}
              >
                {companyList.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>

            <Button
              type="submit"
              disabled={isLoading}
              className="font-bold shadow-xs shrink-0 py-4.5"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" /> Battling...
                </>
              ) : (
                "Run Battle Comparison"
              )}
            </Button>

          </form>

          {error && (
            <div className="p-3 rounded-lg bg-rose-50 dark:bg-rose-950/20 border border-rose-100 dark:border-rose-900/40 text-xs text-rose-600 dark:text-rose-300 flex items-start gap-2 mt-4">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Comparison Grid Results */}
      {comparison && comp && (
        <div className="space-y-6 animate-in fade-in duration-300">
          
          {/* AI Verdict */}
          <div className="p-4 rounded-lg bg-primary/5 border border-primary/20 text-xs leading-relaxed font-semibold italic text-slate-800 dark:text-slate-200">
            ⚔️ <strong>Battle Verdict:</strong> {comparison.verdict}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Company A Card */}
            <Card className="border-2 border-primary/40 shadow-xs">
              <CardHeader className="pb-3 border-b border-border/40 text-center">
                <CardTitle className="text-xl font-black text-primary font-sans">
                  {companyA}
                </CardTitle>
                <CardDescription className="text-xs font-bold">
                  Readiness Score: <span className="text-foreground">{comp.readiness?.companyA}%</span>
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-4 space-y-4 text-xs font-semibold">
                <div className="flex justify-between border-b border-border/30 pb-2">
                  <span className="text-muted-foreground">Salary Potential:</span>
                  <span className="text-emerald-500 font-bold">{comp.salaryPotential?.companyA}</span>
                </div>
                <div className="flex justify-between border-b border-border/30 pb-2">
                  <span className="text-muted-foreground">Typical Difficulty:</span>
                  <span>{comp.difficulty?.companyA}</span>
                </div>
                <div className="flex justify-between border-b border-border/30 pb-2">
                  <span className="text-muted-foreground">Roadmap Length:</span>
                  <span>{comp.roadmapDays?.companyA} Days</span>
                </div>
                <div className="space-y-1">
                  <span className="text-muted-foreground block">Key Skills Required:</span>
                  <div className="flex flex-wrap gap-1">
                    {comp.skillRequirements?.companyA?.map((s: string, idx: number) => (
                      <span key={idx} className="bg-muted px-2 py-0.5 rounded text-[10px]">
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Company B Card */}
            <Card className="border border-border/60 shadow-xs">
              <CardHeader className="pb-3 border-b border-border/40 text-center">
                <CardTitle className="text-xl font-black text-slate-800 dark:text-slate-200 font-sans">
                  {companyB}
                </CardTitle>
                <CardDescription className="text-xs font-bold">
                  Readiness Score: <span className="text-foreground">{comp.readiness?.companyB}%</span>
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-4 space-y-4 text-xs font-semibold">
                <div className="flex justify-between border-b border-border/30 pb-2">
                  <span className="text-muted-foreground">Salary Potential:</span>
                  <span className="text-emerald-500 font-bold">{comp.salaryPotential?.companyB}</span>
                </div>
                <div className="flex justify-between border-b border-border/30 pb-2">
                  <span className="text-muted-foreground">Typical Difficulty:</span>
                  <span>{comp.difficulty?.companyB}</span>
                </div>
                <div className="flex justify-between border-b border-border/30 pb-2">
                  <span className="text-muted-foreground">Roadmap Length:</span>
                  <span>{comp.roadmapDays?.companyB} Days</span>
                </div>
                <div className="space-y-1">
                  <span className="text-muted-foreground block">Key Skills Required:</span>
                  <div className="flex flex-wrap gap-1">
                    {comp.skillRequirements?.companyB?.map((s: string, idx: number) => (
                      <span key={idx} className="bg-muted px-2 py-0.5 rounded text-[10px]">
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>

          </div>

        </div>
      )}

    </div>
  );
}
