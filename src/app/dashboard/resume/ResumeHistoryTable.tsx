"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { FileText, Eye, Trash2, Calendar, HardDrive, CheckCircle, Clock, AlertCircle, Loader2 } from "lucide-react";
import { deleteResumeAction } from "@/lib/actions/resume";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

interface Resume {
  id: string;
  userId: string;
  fileName: string;
  fileUrl: string;
  fileSize: number;
  publicId: string | null;
  version: number;
  status: "ACTIVE" | "ARCHIVED";
  uploadedAt: Date;
  updatedAt: Date;
}

interface ResumeHistoryTableProps {
  resumes: Resume[];
}

export default function ResumeHistoryTable({ resumes }: ResumeHistoryTableProps) {
  const router = useRouter();

  // Modal and action states
  const [selectedResume, setSelectedResume] = useState<Resume | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // File size formatter
  const formatBytes = (bytes: number, decimals = 1) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ["Bytes", "KB", "MB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + " " + sizes[i];
  };

  // Date formatter
  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const handleDeleteConfirm = async () => {
    if (!selectedResume) return;

    setIsDeleting(true);
    setError(null);

    try {
      const response = await deleteResumeAction(selectedResume.id);

      if (!response.success) {
        setError((response as any).error || "Failed to delete the resume.");
      } else {
        setSelectedResume(null);
        router.refresh();
        // Force reload page to refresh dynamic SSR tables
        setTimeout(() => {
          window.location.reload();
        }, 800);
      }
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred during deletion.");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* 1. History Card Layout */}
      <Card className="shadow-sm">
        <CardHeader className="pb-3 border-b border-border/40">
          <CardTitle className="text-lg">Resume Version History</CardTitle>
          <CardDescription>View, manage, and replace your resume documents</CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          {resumes.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-border/40 bg-muted/20 text-xs font-bold text-muted-foreground uppercase tracking-wider">
                    <th className="p-4 pl-6">Version</th>
                    <th className="p-4">Document Details</th>
                    <th className="p-4 hidden sm:table-cell">File Size</th>
                    <th className="p-4 hidden md:table-cell">Upload Date</th>
                    <th className="p-4">Status</th>
                    <th className="p-4 pr-6 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/40 text-sm">
                  {resumes.map((resume) => (
                    <tr
                      key={resume.id}
                      className="hover:bg-muted/10 transition-colors duration-150"
                    >
                      {/* Version Index */}
                      <td className="p-4 pl-6 font-bold text-primary">v{resume.version}</td>

                      {/* File Details */}
                      <td className="p-4 max-w-[200px] sm:max-w-xs md:max-w-sm">
                        <div className="flex items-center gap-2">
                          <FileText className="w-5 h-5 text-muted-foreground shrink-0" />
                          <span className="font-semibold truncate text-slate-800 dark:text-slate-200" title={resume.fileName}>
                            {resume.fileName}
                          </span>
                        </div>
                      </td>

                      {/* File Size */}
                      <td className="p-4 hidden sm:table-cell font-medium text-slate-600 dark:text-slate-400">
                        {formatBytes(resume.fileSize)}
                      </td>

                      {/* Upload Date */}
                      <td className="p-4 hidden md:table-cell text-muted-foreground text-xs font-medium">
                        {formatDate(resume.uploadedAt)}
                      </td>

                      {/* Status Badge */}
                      <td className="p-4">
                        {resume.status === "ACTIVE" ? (
                          <span className="inline-flex items-center gap-1 text-[10px] font-extrabold bg-success/10 text-success border border-success/20 px-2 py-0.5 rounded-full uppercase">
                            <CheckCircle className="w-3 h-3" /> Active
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold bg-muted text-muted-foreground border border-border/45 px-2 py-0.5 rounded-full uppercase">
                            <Clock className="w-3 h-3" /> Archived
                          </span>
                        )}
                      </td>

                      {/* Action buttons */}
                      <td className="p-4 pr-6 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <Button size="icon" variant="ghost" className="h-8 w-8 hover:bg-primary/10 hover:text-primary" asChild>
                            <a href={resume.fileUrl} target="_blank" rel="noopener noreferrer" title="View Document">
                              <Eye className="w-4 h-4" />
                            </a>
                          </Button>
                          <Button
                            size="icon"
                            variant="ghost"
                            className="h-8 w-8 text-danger hover:bg-danger/10 hover:text-danger"
                            onClick={() => {
                              setSelectedResume(resume);
                              setError(null);
                            }}
                            title="Delete Version"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-12 space-y-3 bg-muted/10 border-t border-border/40">
              <FileText className="w-12 h-12 text-muted-foreground/35 mx-auto animate-pulse" />
              <h4 className="text-sm font-bold text-muted-foreground">No Resumes Found</h4>
              <p className="text-xs text-muted-foreground/80 max-w-xs mx-auto leading-normal">
                You have not uploaded any resume versions yet. Use the upload area above to post your first PDF resume.
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* 2. Delete Confirmation Overlay Modal */}
      {selectedResume && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="relative w-full max-w-md rounded-xl border border-border bg-card p-6 shadow-lg animate-in zoom-in-95 duration-200">
            <CardHeader className="p-0 pb-4 border-b border-border/40">
              <CardTitle className="text-base font-bold flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-danger" /> Confirm Document Deletion
              </CardTitle>
              <CardDescription className="text-xs mt-1">
                This action is permanent and cannot be undone.
              </CardDescription>
            </CardHeader>
            <CardContent className="p-0 py-5 space-y-4">
              {error && (
                <div className="flex items-center gap-2 p-3 text-xs bg-danger/10 border border-danger/30 text-danger rounded-lg">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}
              <div className="p-4 rounded-lg bg-muted/30 border border-border space-y-1 text-xs">
                <div className="flex justify-between">
                  <span className="font-medium text-muted-foreground">File Name:</span>
                  <span className="font-bold text-slate-800 dark:text-slate-200 truncate max-w-[220px]">{selectedResume.fileName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-medium text-muted-foreground">Version:</span>
                  <span className="font-bold text-primary">v{selectedResume.version}</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-medium text-muted-foreground">Uploaded On:</span>
                  <span>{formatDate(selectedResume.uploadedAt)}</span>
                </div>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">
                If this is your active resume, deleting it will auto-restore your next newest version as the active resume.
              </p>
            </CardContent>
            <CardFooter className="p-0 pt-4 border-t border-border/40 flex justify-end gap-2.5">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setSelectedResume(null)}
                disabled={isDeleting}
              >
                Cancel
              </Button>
              <Button
                size="sm"
                className="bg-danger text-danger-foreground hover:bg-danger/90 font-semibold"
                onClick={handleDeleteConfirm}
                disabled={isDeleting}
              >
                {isDeleting ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-1 animate-spin" /> Purging...
                  </>
                ) : (
                  "Confirm Delete"
                )}
              </Button>
            </CardFooter>
          </div>
        </div>
      )}
    </div>
  );
}
