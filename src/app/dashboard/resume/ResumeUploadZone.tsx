"use client";

import React, { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { UploadCloud, FileText, Loader2, AlertCircle, CheckCircle } from "lucide-react";
import { uploadResumeAction } from "@/lib/actions/resume";
import { Button } from "@/components/ui/button";

export default function ResumeUploadZone() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [isDragActive, setIsDragActive] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const validateFile = (file: File): boolean => {
    setError(null);
    setSuccess(null);

    // Enforce PDF only
    const extension = file.name.split(".").pop()?.toLowerCase();
    if (file.type !== "application/pdf" && extension !== "pdf") {
      setError("Invalid file type. Only PDF resume documents are accepted.");
      return false;
    }

    // Enforce 5MB size limit
    const maxBytes = 5 * 1024 * 1024;
    if (file.size > maxBytes) {
      setError("File is too large. Maximum size allowed is 5MB.");
      return false;
    }

    return true;
  };

  const handleUpload = async (file: File) => {
    if (!validateFile(file)) return;

    setIsUploading(true);
    setError(null);
    setSuccess(null);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await uploadResumeAction(formData);

      if (!response.success) {
        setError(response.error || "File upload failed.");
      } else {
        setSuccess(response.message || "Resume uploaded successfully!");
        router.refresh();
        // Force a page reload after short delay to refresh SSR data
        setTimeout(() => {
          window.location.reload();
        }, 1000);
      }
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred during uploading.");
    } finally {
      setIsUploading(false);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragActive(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragActive(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleUpload(e.dataTransfer.files[0]);
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleUpload(e.target.files[0]);
    }
  };

  const triggerFileInput = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  return (
    <div className="space-y-4">
      {/* Upload Zone Panel */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={triggerFileInput}
        className={`group relative overflow-hidden rounded-xl border-2 border-dashed p-10 text-center cursor-pointer transition-all duration-300 ${
          isDragActive
            ? "border-primary bg-primary/5"
            : "border-border hover:border-primary/50 hover:bg-muted/10"
        } ${isUploading ? "pointer-events-none opacity-80" : ""}`}
      >
        <input
          type="file"
          accept=".pdf"
          ref={fileInputRef}
          onChange={handleFileInputChange}
          className="hidden"
          disabled={isUploading}
        />

        <div className="flex flex-col items-center justify-center space-y-4">
          <div className="p-3.5 rounded-full bg-muted border border-border group-hover:scale-105 group-hover:text-primary transition-all duration-300">
            {isUploading ? (
              <Loader2 className="w-8 h-8 text-primary animate-spin" />
            ) : (
              <UploadCloud className="w-8 h-8 text-muted-foreground group-hover:text-primary transition-all duration-300" />
            )}
          </div>

          <div className="space-y-1.5 max-w-sm">
            <h3 className="font-heading text-sm font-bold tracking-tight">
              {isUploading ? "Uploading Resume Document..." : "Upload your resume"}
            </h3>
            <p className="text-xs text-muted-foreground leading-normal">
              Drag and drop your PDF file here, or click to browse your local filesystem
            </p>
          </div>

          <div className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest bg-muted border border-border px-3 py-1 rounded-full">
            PDF only (Max 5MB)
          </div>
        </div>
      </div>

      {/* Upload Alerts */}
      {error && (
        <div className="flex items-center gap-2 p-3 text-xs bg-danger/10 border border-danger/30 text-danger rounded-lg">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span className="font-medium">{error}</span>
        </div>
      )}
      {success && (
        <div className="flex items-center gap-2 p-3 text-xs bg-success/10 border border-success/30 text-success rounded-lg animate-pulse">
          <CheckCircle className="w-4 h-4 shrink-0" />
          <span className="font-semibold">{success}</span>
        </div>
      )}
    </div>
  );
}
