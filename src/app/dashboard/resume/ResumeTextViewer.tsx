"use client";

import React, { useState } from "react";
import { CheckCircle, Clock, AlertCircle, Copy, Check } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

interface Resume {
  id: string;
  fileName: string;
  fileUrl: string;
  fileSize: number;
  version: number;
  status: "ACTIVE" | "ARCHIVED";
  resumeText: string | null;
  textExtractionStatus: "PENDING" | "SUCCESS" | "FAILED";
  textExtractionError: string | null;
  extractedAt: Date | null;
}

interface ResumeTextViewerProps {
  activeResume: Resume;
}

export default function ResumeTextViewer({ activeResume }: ResumeTextViewerProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    if (!activeResume.resumeText) return;
    try {
      await navigator.clipboard.writeText(activeResume.resumeText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy text:", err);
    }
  };

  const formatDate = (date: Date | null) => {
    if (!date) return "";
    return new Date(date).toLocaleString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <Card className="shadow-sm">
      <CardHeader className="pb-3 border-b border-border/40 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <CardTitle className="text-lg">Extracted Resume Text</CardTitle>
          <CardDescription>
            Plain text extracted from your active resume document (used for job matching)
          </CardDescription>
        </div>

        {/* Extraction Status Badges */}
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider mr-1">
            Status:
          </span>
          {activeResume.textExtractionStatus === "SUCCESS" && (
            <span className="inline-flex items-center gap-1 text-[10px] font-extrabold bg-success/10 text-success border border-success/20 px-2.5 py-1 rounded-full uppercase">
              <CheckCircle className="w-3.5 h-3.5 text-success" /> Success
            </span>
          )}
          {activeResume.textExtractionStatus === "PENDING" && (
            <span className="inline-flex items-center gap-1 text-[10px] font-bold bg-warning/10 text-warning border border-warning/20 px-2.5 py-1 rounded-full uppercase">
              <Clock className="w-3.5 h-3.5 text-warning animate-pulse" /> Pending
            </span>
          )}
          {activeResume.textExtractionStatus === "FAILED" && (
            <span className="inline-flex items-center gap-1 text-[10px] font-bold bg-danger/10 text-danger border border-danger/20 px-2.5 py-1 rounded-full uppercase">
              <AlertCircle className="w-3.5 h-3.5 text-danger" /> Failed
            </span>
          )}
        </div>
      </CardHeader>
      <CardContent className="pt-6">
        {/* SUCCESS View */}
        {activeResume.textExtractionStatus === "SUCCESS" && (
          <div className="space-y-4">
            <div className="flex justify-between items-center text-xs">
              {activeResume.extractedAt && (
                <p className="text-muted-foreground font-medium">
                  Extracted on: <span className="font-semibold">{formatDate(activeResume.extractedAt)}</span>
                </p>
              )}
              {activeResume.resumeText && (
                <Button
                  size="sm"
                  variant="outline"
                  className="flex items-center gap-1.5 h-8 font-semibold shadow-xs"
                  onClick={handleCopy}
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-success" /> Copied!
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" /> Copy Text
                    </>
                  )}
                </Button>
              )}
            </div>

            <div className="relative rounded-xl border border-border/60 bg-muted/30 dark:bg-muted/10 p-4">
              <pre className="max-h-96 overflow-y-auto font-mono text-xs text-slate-700 dark:text-slate-300 whitespace-pre-wrap select-text leading-relaxed p-1">
                {activeResume.resumeText || "No text content found in the parsed document."}
              </pre>
            </div>
          </div>
        )}

        {/* FAILED View */}
        {activeResume.textExtractionStatus === "FAILED" && (
          <div className="flex items-start gap-3.5 p-4 bg-danger/10 border border-danger/20 text-danger rounded-xl text-xs">
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
            <div className="space-y-1.5">
              <h4 className="font-bold uppercase tracking-wider">Extraction Failure Details</h4>
              <p className="leading-relaxed">
                {activeResume.textExtractionError || "An unexpected error occurred during processing."}
              </p>
              <p className="text-muted-foreground mt-2 leading-relaxed">
                Tip: Enforce that your uploaded PDF document contains selectable and copyable text instead of scanned image files. Scanned images are not readable by the text parser.
              </p>
            </div>
          </div>
        )}

        {/* PENDING View */}
        {activeResume.textExtractionStatus === "PENDING" && (
          <div className="text-center py-10 space-y-3 bg-muted/10 border border-dashed border-border rounded-xl">
            <Clock className="w-8 h-8 text-warning mx-auto animate-spin" />
            <h4 className="text-sm font-bold text-slate-700 dark:text-slate-300">Extraction Pending</h4>
            <p className="text-xs text-muted-foreground max-w-xs mx-auto">
              Your resume text extraction queue is currently waiting for file processing tasks to begin.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
