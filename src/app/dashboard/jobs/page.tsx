"use client";

import React from "react";
import { Briefcase, Search, Sparkles, Star } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export default function JobsPage() {
  const dummyJobs = [
    {
      title: "Graduate Software Engineer",
      company: "Google",
      location: "Bengaluru, IN",
      match: "94%",
      tag: "Excellent Match",
    },
    {
      title: "Frontend Developer",
      company: "Microsoft",
      location: "Hyderabad, IN",
      match: "88%",
      tag: "Strong Match",
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold tracking-tight">Job Match Engine</h1>
          <p className="text-muted-foreground mt-1">
            Discover roles suited to your profile and analyze matching compatibility metrics.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Input placeholder="Search job roles..." className="w-64" />
          <Button variant="secondary" className="shrink-0">
            <Search className="w-4 h-4 mr-2" /> Search
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {dummyJobs.map((job, idx) => (
          <Card key={idx} className="hover:-translate-y-0.5 transition-all duration-200">
            <CardHeader className="pb-2">
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle className="text-lg">{job.title}</CardTitle>
                  <CardDescription className="font-medium text-xs mt-1">{job.company} • {job.location}</CardDescription>
                </div>
                <span className="inline-flex items-center gap-1 text-xs bg-success/15 text-success font-semibold px-2.5 py-1 rounded-full">
                  <Star className="w-3.5 h-3.5 fill-success" />
                  {job.match}
                </span>
              </div>
            </CardHeader>
            <CardContent className="mt-4 flex gap-3 justify-end border-t border-border/40 pt-4">
              <Button size="sm" variant="outline">
                View Skill Gaps
              </Button>
              <Button size="sm">
                Apply Now
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
