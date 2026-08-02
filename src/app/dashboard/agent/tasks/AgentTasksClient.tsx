"use client";

import React, { useState } from "react";
import {
  CheckSquare,
  CheckCircle2,
  Zap,
  Layers,
  Sparkles
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

interface AgentTasksClientProps {
  initialData: any;
}

export default function AgentTasksClient({ initialData }: AgentTasksClientProps) {
  const [tasks, setTasks] = useState<any[]>(
    initialData?.decisionEngineTasks || [
      { id: "1", taskName: "Complete Docker Microservice Project", category: "Project", impactGain: 3.5, reason: "Fixes highest current cloud portfolio bottleneck", status: "PENDING" },
      { id: "2", taskName: "Practice 2 Voice Interview Rounds", category: "Interview", impactGain: 2.0, reason: "Improves confidence and communication clarity score", status: "PENDING" },
      { id: "3", taskName: "Refactor Resume Projects Section", category: "Resume", impactGain: 1.5, reason: "Maximizes ATS keyword matching for target recruiters", status: "COMPLETED" }
    ]
  );

  const toggleTask = (id: string) => {
    setTasks((prev) =>
      prev.map((t) =>
        t.id === id
          ? { ...t, status: t.status === "COMPLETED" ? "PENDING" : "COMPLETED" }
          : t
      )
    );
  };

  return (
    <div className="space-y-6">
      
      <Card className="border border-border/60 shadow-xs">
        <CardHeader className="pb-3 border-b border-border/40">
          <CardTitle className="text-sm font-bold flex items-center gap-2">
            <CheckSquare className="w-4.5 h-4.5 text-primary" /> Smart Task Generator & Priority Manager
          </CardTitle>
          <CardDescription className="text-xs">
            Tasks dynamically assigned by Pilot AI sorted by highest impact on target company readiness
          </CardDescription>
        </CardHeader>

        <CardContent className="pt-6 space-y-4">
          {tasks.map((t) => {
            const isCompleted = t.status === "COMPLETED";

            return (
              <div
                key={t.id}
                onClick={() => toggleTask(t.id)}
                className={`p-4 rounded-xl border cursor-pointer transition-all flex items-start gap-3 ${
                  isCompleted
                    ? "border-emerald-500/40 bg-emerald-500/5 opacity-75"
                    : "border-border/60 bg-muted/10 hover:border-primary/40 shadow-xs"
                }`}
              >
                <div className="mt-0.5 shrink-0">
                  <CheckCircle2
                    className={`w-5 h-5 ${
                      isCompleted ? "text-emerald-500 fill-emerald-500/20" : "text-muted-foreground"
                    }`}
                  />
                </div>

                <div className="space-y-1 text-xs flex-grow">
                  <div className="flex justify-between items-center font-bold">
                    <span className={isCompleted ? "line-through text-muted-foreground" : "text-slate-800 dark:text-slate-200"}>
                      {t.taskName}
                    </span>
                    <span className="bg-primary/10 text-primary text-[10px] px-2 py-0.5 rounded font-black">
                      +{t.impactGain}% Impact
                    </span>
                  </div>
                  <p className="text-[11px] text-muted-foreground italic">💡 {t.reason}</p>
                </div>
              </div>
            );
          })}
        </CardContent>
      </Card>

    </div>
  );
}
