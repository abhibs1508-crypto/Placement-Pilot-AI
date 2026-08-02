export const dynamic = "force-dynamic";

import React from "react";
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { FileText, ArrowUpRight, History, CheckCircle, Clock } from "lucide-react";
import { getUserResumes } from "@/lib/services/resume";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import ResumeUploadZone from "./ResumeUploadZone";
import ResumeHistoryTable from "./ResumeHistoryTable";

import ResumeTextViewer from "./ResumeTextViewer";
import ResumeAnalysisViewer from "./ResumeAnalysisViewer";
import CareerIntelligenceViewer from "./CareerIntelligenceViewer";
import { getCareerRecommendations, generateCareerIntelligence } from "@/lib/services/careerIntelligence";

export default async function ResumeManagementPage() {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/login");
  }

  const userId = session.user.id;
  
  // Fetch history list from repository
  const resumes = await getUserResumes(userId);
  const activeResume = resumes.find((r) => r.status === "ACTIVE");

  // Fetch career recommendations if resume analysis is complete
  let careerRecommendations: any[] = [];
  if (activeResume && activeResume.analysis?.analysisStatus === "COMPLETED") {
    careerRecommendations = await getCareerRecommendations(activeResume.id);
    
    // Auto-generate for legacy resumes that completed analysis but don't have recommendations yet
    if (careerRecommendations.length === 0 && activeResume.resumeText) {
      try {
        console.log(`Auto-generating career intelligence on search for legacy resume v${activeResume.version}`);
        const result = await generateCareerIntelligence(userId, activeResume.id, activeResume.resumeText);
        careerRecommendations = result.domains;
        // Re-retrieve to get full DB schema populated records
        careerRecommendations = await getCareerRecommendations(activeResume.id);
      } catch (err) {
        console.error("[Career Intel Auto-Gen Error] Failed to generate for legacy resume:", err);
      }
    }
  }

  // File size formatter helper
  const formatBytes = (bytes: number, decimals = 1) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ["Bytes", "KB", "MB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + " " + sizes[i];
  };

  return (
    <div className="space-y-8 max-w-5xl mx-auto pb-12">
      {/* 1. Header Area */}
      <div className="flex flex-col gap-1">
        <h1 className="font-heading text-2xl md:text-3xl font-bold tracking-tight">Resume Management</h1>
        <p className="text-muted-foreground text-sm font-medium">
          Upload and archive resume versions to track your profile progress
        </p>
      </div>

      {/* 2. Top Summary Panel */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Active Resume Card */}
        <Card className="md:col-span-2 border-l-4 border-l-success shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-bold text-muted-foreground uppercase tracking-widest">
              Active Resume version
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-2">
            {activeResume ? (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-lg bg-success/10 text-success border border-success/20">
                    <FileText className="w-6 h-6" />
                  </div>
                  <div className="space-y-0.5 max-w-[240px] sm:max-w-xs md:max-w-md">
                    <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200 truncate" title={activeResume.fileName}>
                      {activeResume.fileName}
                    </h4>
                    <p className="text-xs text-muted-foreground">
                      Version <span className="font-bold text-primary">v{activeResume.version}</span> • {formatBytes(activeResume.fileSize)}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <a
                    href={activeResume.fileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center rounded-md text-xs font-bold ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 border border-input bg-background hover:bg-muted h-9 px-3 gap-1.5"
                  >
                    View active PDF <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-2.5 text-xs text-muted-foreground py-2.5">
                <CheckCircle className="w-4 h-4 text-muted-foreground/50 shrink-0" />
                <span>No active resume set. Upload your first resume file below.</span>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Versions Count Card */}
        <Card className="shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-bold text-muted-foreground uppercase tracking-widest">
              Total Versions
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-2 flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-muted text-muted-foreground">
              <History className="w-6 h-6" />
            </div>
            <div>
              <div className="text-2xl font-black text-foreground font-sans">
                {resumes.length}
              </div>
              <p className="text-[10px] text-muted-foreground font-medium">Uploaded documents</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 3. Main Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Upload Zone Area */}
        <div className="space-y-4">
          <h3 className="font-heading text-sm font-bold tracking-wider uppercase text-muted-foreground">
            Document Upload
          </h3>
          <ResumeUploadZone />
        </div>

        {/* History Feed Area */}
        <div className="lg:col-span-2 space-y-4">
          <h3 className="font-heading text-sm font-bold tracking-wider uppercase text-muted-foreground">
            History Feed
          </h3>
          <ResumeHistoryTable resumes={resumes as any} />
        </div>
      </div>

      {/* 4. AI Resume Analysis Dashboard */}
      {activeResume && (
        <ResumeAnalysisViewer activeResume={activeResume as any} />
      )}

      {/* 4.5. AI Career Intelligence Panel */}
      {activeResume && activeResume.analysis?.analysisStatus === "COMPLETED" && (
        <CareerIntelligenceViewer 
          careerRecommendations={careerRecommendations} 
          recommendedJobsJson={activeResume.analysis.recommendedJobs}
        />
      )}

      {/* 5. Extracted Resume Content Viewer */}
      {activeResume && (
        <ResumeTextViewer activeResume={activeResume as any} />
      )}
    </div>
  );
}
