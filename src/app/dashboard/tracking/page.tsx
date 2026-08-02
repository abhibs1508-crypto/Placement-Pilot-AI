"use client";

import React from "react";
import { TrendingUp, Award, CheckCircle, BarChart } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function TrackingPage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-heading text-2xl font-bold tracking-tight">Placement Readiness Tracking</h1>
        <p className="text-muted-foreground mt-1">
          Review your progression metrics, strengths, weaknesses, and recruiter eligibility status.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold text-muted-foreground">Solved Problems</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">148 / 250</div>
            <p className="text-xs text-muted-foreground mt-1">Target is 250 problems for tier-1 roles</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold text-muted-foreground">Mock Interviews</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">3 Completed</div>
            <p className="text-xs text-muted-foreground mt-1">Average evaluation score: 7.8/10</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold text-muted-foreground">Profile Badges</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">5 Earned</div>
            <p className="text-xs text-muted-foreground mt-1">Earn badges by finishing preparation sprints</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
