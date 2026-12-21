"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  MessageSquare,
  Sparkles,
  ArrowRight,
  Clock,
  Compass,
  AlertTriangle,
  Loader2,
  CheckCircle2,
  PlayCircle,
  FileText,
  Send,
  Award,
  ChevronDown,
  ChevronUp,
  User,
  Cpu,
  Mic,
  MicOff,
  Volume2,
  Globe,
  Settings,
  Zap,
  ShieldCheck,
  TrendingUp,
  LineChart,
  Grid,
  ListFilter
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import {
  startInterviewAction,
  submitAnswerAction,
  finalizeSessionAction
} from "@/lib/actions/interview";
import { safeNumeric, safeStrokeDashoffset } from "@/lib/utils";

// Safe JSON parser helpers
const parseJsonArray = (val: any): string[] => {
  if (Array.isArray(val)) return val;
  if (typeof val === "string") {
    try {
      return JSON.parse(val);
    } catch {
      return [];
    }
  }
  return [];
};

const parseJsonObject = (val: any): Record<string, any> => {
  if (val && typeof val === "object" && !Array.isArray(val)) return val;
  if (typeof val === "string") {
    try {
      return JSON.parse(val);
    } catch {
      return {};
    }
  }
  return {};
};

// Web Speech Synthesis (TTS) Helper
const speakText = (text: string, langName: string) => {
  if (typeof window === "undefined" || !window.speechSynthesis) return;
  window.speechSynthesis.cancel();
  
  // Clean bilingual indicator brackets before speaking
  const cleanSpeechText = text.replace(/\[.*?\]:/g, "").trim();
  const utterance = new SpeechSynthesisUtterance(cleanSpeechText);
  
  const langCodes: Record<string, string> = {
    "English": "en-US",
    "Hindi": "hi-IN",
    "Gujarati": "gu-IN",
    "Tamil": "ta-IN",
    "Telugu": "te-IN",
    "Marathi": "mr-IN",
    "Bengali": "bn-IN",
    "Kannada": "kn-IN",
    "Malayalam": "ml-IN",
    "Punjabi": "pa-IN",
    "Urdu": "ur-PK"
  };
  
  utterance.lang = langCodes[langName] || "en-US";
  window.speechSynthesis.speak(utterance);
};

// Web Speech Recognition (STT) Initialization
let SpeechRecognitionInstance: any = null;
if (typeof window !== "undefined") {
  const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
  if (SpeechRecognition) {
    SpeechRecognitionInstance = new SpeechRecognition();
    SpeechRecognitionInstance.continuous = true;
    SpeechRecognitionInstance.interimResults = true;
  }
}

interface InterviewClientProps {
  initialResumes: any[];
  initialActiveResume: any | null;
  initialCareerDomains: any[];
  initialSessions: any[];
  initialTargetRole?: string;
}

export default function InterviewClient({
  initialResumes,
  initialActiveResume,
  initialCareerDomains,
  initialSessions,
  initialTargetRole = ""
}: InterviewClientProps) {
  const [sessions, setSessions] = useState<any[]>(initialSessions);
  const [activeSession, setActiveSession] = useState<any | null>(null);
  const [activeQuestion, setActiveQuestion] = useState<any | null>(null);
  const [answersMap, setAnswersMap] = useState<Record<string, string>>({});
  
  // Setup variables
  const [phase, setPhase] = useState<"setup" | "active" | "final">("setup");
  const [activeResumeId] = useState(initialActiveResume?.id || (initialResumes[0]?.id || ""));
  const [targetRole, setTargetRole] = useState(
    initialTargetRole || initialCareerDomains[0]?.domain || "Full Stack Developer"
  );
  const [interviewType, setInterviewType] = useState("Technical");
  const [interviewMode, setInterviewMode] = useState<"Text" | "Voice">("Text");
  const [selectedLanguage, setSelectedLanguage] = useState("English");

  const roleOptions = [
    ...(targetRole ? [{ value: targetRole, label: targetRole }] : []),
    ...initialCareerDomains.map((c) => ({ value: c.domain, label: c.domain })),
    { value: "Frontend Developer", label: "Frontend Developer" },
    { value: "Backend Developer", label: "Backend Developer" },
    { value: "Full Stack Developer", label: "Full Stack Developer" },
    { value: "AI Engineer", label: "AI Engineer" },
    { value: "Cloud Engineer", label: "Cloud Engineer" },
    { value: "DevOps Engineer", label: "DevOps Engineer" },
    { value: "Data Scientist", label: "Data Scientist" }
  ].filter((v, i, self) => self.findIndex((t) => t.value === v.value) === i);

  const typeOptions = [
    { value: "Technical", label: "Technical Interview" },
    { value: "HR", label: "HR Interview" },
    { value: "Behavioral", label: "Behavioral Interview" },
    { value: "Project Discussion", label: "Project Discussion" },
    { value: "Mixed", label: "Mixed Interview" }
  ];

  // Timer states
  const [seconds, setSeconds] = useState(0);
  const [isTimerRunning, setIsTimerRunning] = useState(false);

  // Microphones and speech states
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [expandedFeedbackId, setExpandedFeedbackId] = useState<string | null>(null);

  const chatEndRef = useRef<HTMLDivElement>(null);

  // Scroll to bottom helper
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [activeSession?.questions]);

  // Audio synthesis tick-off upon receiving a new question in Voice mode
  useEffect(() => {
    if (interviewMode === "Voice" && activeQuestion && phase === "active") {
      speakText(activeQuestion.question, selectedLanguage);
      setIsSpeaking(true);
    }
  }, [activeQuestion?.id, interviewMode, phase]);

  // Timer tick handler
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (isTimerRunning) {
      interval = setInterval(() => {
        setSeconds((prev) => prev + 1);
      }, 1000);
    } else {
      if (interval) clearInterval(interval);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isTimerRunning]);

  const formatTime = (totalSecs: number) => {
    const mins = Math.floor(totalSecs / 60);
    const secs = totalSecs % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  const startTimer = () => {
    setSeconds(0);
    setIsTimerRunning(true);
  };

  const stopTimer = () => {
    setIsTimerRunning(false);
  };

  // Browser Speech-to-Text handler
  const handleToggleListening = () => {
    if (!SpeechRecognitionInstance) {
      alert("Speech recognition is not supported in this browser. Please use Chrome or Microsoft Edge.");
      return;
    }

    if (isListening) {
      SpeechRecognitionInstance.stop();
      setIsListening(false);
    } else {
      const langCodes: Record<string, string> = {
        "English": "en-US",
        "Hindi": "hi-IN",
        "Gujarati": "gu-IN",
        "Tamil": "ta-IN",
        "Telugu": "te-IN",
        "Marathi": "mr-IN",
        "Bengali": "bn-IN",
        "Kannada": "kn-IN",
        "Malayalam": "ml-IN",
        "Punjabi": "pa-IN",
        "Urdu": "ur-PK"
      };
      
      SpeechRecognitionInstance.lang = langCodes[selectedLanguage] || "en-US";
      
      // Stop synthesis speech if active
      if (window.speechSynthesis) {
        window.speechSynthesis.cancel();
        setIsSpeaking(false);
      }

      SpeechRecognitionInstance.start();
      setIsListening(true);

      SpeechRecognitionInstance.onresult = (event: any) => {
        let finalTranscript = "";
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            finalTranscript += event.results[i][0].transcript;
          }
        }
        if (finalTranscript.trim()) {
          setAnswersMap((prev) => ({
            ...prev,
            [activeQuestion.id]: ((prev[activeQuestion.id] || "") + " " + finalTranscript).trim()
          }));
        }
      };

      SpeechRecognitionInstance.onerror = (event: any) => {
        console.error("Speech recognition error:", event.error);
        setIsListening(false);
      };

      SpeechRecognitionInstance.onend = () => {
        setIsListening(false);
      };
    }
  };

  const handleStartInterview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeResumeId) {
      setError("Please upload and analyze a resume version first.");
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const result = await startInterviewAction(
        activeResumeId,
        targetRole,
        interviewType,
        interviewMode
      );
      
      if (result.success && result.sessionId) {
        const fetchResult = await fetch(`/api/session-details?id=${result.sessionId}`).then((res) => res.json());
        if (fetchResult.success && fetchResult.session) {
          setActiveSession(fetchResult.session);
          const firstQ = fetchResult.session.questions[0];
          setActiveQuestion(firstQ);
          setAnswersMap({});
          setPhase("active");
          startTimer();
        } else {
          location.reload();
        }
      } else {
        setError(result.error || "Failed to initialize interview question stream.");
      }
    } catch (err: any) {
      setError(err.message || "Failed to trigger mock interview agent.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmitAnswer = async (e: React.FormEvent) => {
    e.preventDefault();
    const currentAnswer = answersMap[activeQuestion.id] || "";
    if (currentAnswer.trim().length === 0) {
      setError("Please write down or speak your answer before submitting.");
      return;
    }

    // Stop listening/speaking
    if (isListening && SpeechRecognitionInstance) {
      SpeechRecognitionInstance.stop();
      setIsListening(false);
    }
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    }

    setIsLoading(true);
    setError(null);

    try {
      const result = await submitAnswerAction(
        activeSession.id,
        activeQuestion.id,
        currentAnswer,
        selectedLanguage
      );
      
      if (result.success) {
        const data = result as any;
        
        // Update questions stream with bilingual text translations
        const updatedQuestions = activeSession.questions.map((q: any) =>
          q.id === activeQuestion.id
            ? {
                ...q,
                userAnswer: data.evaluation.originalAnswerTranslated || currentAnswer,
                userAnswerOriginal: currentAnswer,
                userAnswerTranslated: data.evaluation.originalAnswerTranslated || currentAnswer,
                userLanguage: selectedLanguage,
                aiFeedback: data.evaluation,
                score: data.overallScore
              }
            : q
        );

        let nextSession = { ...activeSession, questions: updatedQuestions };
        
        if (data.isFinalQuestion || !data.nextQuestionId) {
          const finalResult = await finalizeSessionAction(activeSession.id);
          if (finalResult.success && finalResult.session) {
            setActiveSession(finalResult.session);
            stopTimer();
            setPhase("final");
          } else {
            setError(finalResult.error || "Failed to compute session final grades.");
          }
        } else {
          const nextQ = {
            id: data.nextQuestionId,
            question: data.nextQuestionText || "Could you expand further on that concept?",
            order: activeQuestion.order + 1,
            userAnswer: null,
            aiFeedback: null,
            score: 0
          };
          nextSession.questions.push(nextQ);
          setActiveSession(nextSession);
          setActiveQuestion(nextQ);
        }
      } else {
        setError(result.error || "Failed to submit answer and load next question.");
      }
    } catch (err: any) {
      setError(err.message || "Failed to submit answer.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleViewHistoricalSession = async (sess: any) => {
    setIsLoading(true);
    setError(null);
    try {
      const fetchResult = await fetch(`/api/session-details?id=${sess.id}`).then((res) => res.json()).catch(() => ({ success: false }));
      if (fetchResult.success && fetchResult.session) {
        setActiveSession(fetchResult.session);
        setPhase("final");
      } else {
        setActiveSession(sess);
        setPhase("final");
      }
    } catch {
      setActiveSession(sess);
      setPhase("final");
    } finally {
      setIsLoading(false);
    }
  };

  // Helper metric score styles
  const getScoreColorClass = (score: number) => {
    if (score >= 85) return "text-emerald-500";
    if (score >= 70) return "text-blue-500";
    if (score >= 50) return "text-amber-500";
    return "text-rose-500";
  };

  const getScoreBgClass = (score: number) => {
    if (score >= 85) return "bg-emerald-500";
    if (score >= 70) return "bg-blue-500";
    if (score >= 50) return "bg-amber-500";
    return "bg-rose-500";
  };

  const getAccuracyColor = (score: number) => {
    if (score >= 80) return "text-emerald-600 bg-emerald-50 dark:bg-emerald-950/20";
    if (score >= 60) return "text-blue-600 bg-blue-50 dark:bg-blue-950/20";
    return "text-rose-600 bg-rose-50 dark:bg-rose-950/20";
  };

  // Helper calculation to calculate averages of secondary scores (e.g. problem solving)
  const getSecondaryAvg = (key: string) => {
    if (!activeSession || !activeSession.questions) return 0;
    const answered = activeSession.questions.filter((q: any) => q.userAnswer !== null);
    if (answered.length === 0) return 0;
    
    let total = 0;
    answered.forEach((q: any) => {
      const f = parseJsonObject(q.aiFeedback);
      total += Number(f[key]) || 50;
    });
    return Math.round(total / answered.length);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      
      {/* Title */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-border/40 pb-4">
        <div className="flex flex-col gap-0.5">
          <h1 className="font-heading text-xl md:text-2xl font-bold tracking-tight flex items-center gap-2">
            <Zap className="w-5.5 h-5.5 text-primary" /> AI Interview Copilot
          </h1>
          <p className="text-muted-foreground text-xs font-medium">
            Production-grade conversational simulator equipped with real-time translation, speech analysis, and performance timelines
          </p>
        </div>

        {phase === "active" && activeSession && (
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1.5 bg-muted text-xs font-semibold px-3 py-1.5 rounded-full border border-border/60">
              <Clock className="w-3.5 h-3.5 text-primary" /> {formatTime(seconds)}
            </span>
            <span className="flex items-center gap-1.5 bg-primary/10 text-primary text-xs font-semibold px-3 py-1.5 rounded-full border border-primary/20">
              <ShieldCheck className="w-3.5 h-3.5" /> Copilot Active
            </span>
          </div>
        )}
      </div>

      {/* 1. SETUP PAGE */}
      {phase === "setup" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Config Setup (7 cols) */}
          <div className="lg:col-span-7 space-y-6">
            <Card className="border border-border/60 shadow-xs backdrop-blur-xs bg-card/90">
              <CardHeader className="pb-4">
                <CardTitle className="text-base font-bold flex items-center gap-2">
                  <Settings className="w-5 h-5 text-primary" /> Interview Simulator Setup
                </CardTitle>
                <CardDescription className="text-xs">
                  Set target criteria and modes to launch the real-time AI mock simulator
                </CardDescription>
              </CardHeader>
              <CardContent>
                {initialResumes.length === 0 ? (
                  <div className="p-6 rounded-lg bg-rose-50 dark:bg-rose-950/20 border border-rose-100 dark:border-rose-900/40 text-center space-y-3">
                    <AlertTriangle className="w-8 h-8 text-rose-500 mx-auto" />
                    <h4 className="text-sm font-bold text-rose-800 dark:text-rose-200">No Resume Found</h4>
                    <p className="text-xs text-rose-600 dark:text-rose-300">
                      Please upload and analyze at least one PDF resume version before launching an AI mock interview.
                    </p>
                    <Button asChild size="sm" variant="outline" className="mt-2 font-bold">
                      <a href="/dashboard/resume">Upload Resume</a>
                    </Button>
                  </div>
                ) : (
                  <form onSubmit={handleStartInterview} className="space-y-5">
                    
                    {/* Setup grids */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      
                      {/* Target role */}
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1">
                          <Globe className="w-3.5 h-3.5 text-primary" /> Target Role
                        </label>
                        <Select
                          options={roleOptions}
                          value={targetRole}
                          onChange={(e) => setTargetRole(e.target.value)}
                        />
                      </div>

                      {/* Type selection */}
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1">
                          <ListFilter className="w-3.5 h-3.5 text-primary" /> Interview Focus
                        </label>
                        <Select
                          options={typeOptions}
                          value={interviewType}
                          onChange={(e) => setInterviewType(e.target.value)}
                        />
                      </div>

                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      
                      {/* Interview Mode selector */}
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1">
                          <Zap className="w-3.5 h-3.5 text-primary" /> Interview Mode
                        </label>
                        <div className="grid grid-cols-2 gap-2">
                          <Button
                            type="button"
                            variant={interviewMode === "Text" ? "default" : "outline"}
                            onClick={() => setInterviewMode("Text")}
                            className="font-bold text-xs"
                          >
                            Text Mode
                          </Button>
                          <Button
                            type="button"
                            variant={interviewMode === "Voice" ? "default" : "outline"}
                            onClick={() => setInterviewMode("Voice")}
                            className="font-bold text-xs"
                          >
                            Voice Mode
                          </Button>
                        </div>
                      </div>

                      {/* Language Selection */}
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1">
                          <Globe className="w-3.5 h-3.5 text-primary" /> Primary Language
                        </label>
                        <Select
                          options={[
                            { value: "English", label: "English" },
                            { value: "Hindi", label: "Hindi (हिन्दी)" },
                            { value: "Gujarati", label: "Gujarati (ગુજરાતી)" },
                            { value: "Tamil", label: "Tamil (தமிழ்)" },
                            { value: "Telugu", label: "Telugu (తెలుగు)" },
                            { value: "Marathi", label: "Marathi (मराठी)" },
                            { value: "Bengali", label: "Bengali (বাংলা)" },
                            { value: "Kannada", label: "Kannada (ಕನ್ನಡ)" },
                            { value: "Malayalam", label: "Malayalam (മലയാളം)" },
                            { value: "Punjabi", label: "Punjabi (ਪੰਜਾਬੀ)" },
                            { value: "Urdu", label: "Urdu (اردو)" }
                          ]}
                          value={selectedLanguage}
                          onChange={(e) => setSelectedLanguage(e.target.value)}
                        />
                      </div>

                    </div>

                    {error && (
                      <div className="p-3 rounded-lg bg-rose-50 dark:bg-rose-950/20 border border-rose-100 dark:border-rose-900/40 text-xs text-rose-600 dark:text-rose-300 flex items-start gap-2">
                        <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                        <span>{error}</span>
                      </div>
                    )}

                    <Button
                      type="submit"
                      disabled={isLoading}
                      className="w-full font-bold shadow-xs py-5"
                    >
                      {isLoading ? (
                        <>
                          <Loader2 className="w-4.5 h-4.5 mr-2 animate-spin" /> Preparing Interviewer...
                        </>
                      ) : (
                        <>
                          <PlayCircle className="w-4.5 h-4.5 mr-2" /> Launch AI Interview Room
                        </>
                      )}
                    </Button>
                  </form>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Historical sessions log */}
          <div className="lg:col-span-5">
            <Card className="border border-border/60 shadow-xs h-full flex flex-col justify-between backdrop-blur-xs bg-card/90">
              <CardHeader className="pb-3 border-b border-border/40">
                <CardTitle className="text-sm font-bold flex items-center gap-2">
                  <Clock className="w-4.5 h-4.5 text-primary" /> Session History & Grades
                </CardTitle>
                <CardDescription className="text-xs">
                  Review metrics from your completed mock interview sessions
                </CardDescription>
              </CardHeader>
              <CardContent className="flex-grow p-0">
                {sessions.length === 0 ? (
                  <div className="p-8 text-center text-xs text-muted-foreground italic h-full flex items-center justify-center">
                    No mock interviews completed yet.
                  </div>
                ) : (
                  <div className="divide-y divide-border/40 max-h-[340px] overflow-y-auto">
                    {sessions.map((sess) => (
                      <button
                        key={sess.id}
                        onClick={() => handleViewHistoricalSession(sess)}
                        className="w-full text-left p-3.5 hover:bg-muted/40 transition-colors flex justify-between items-center text-xs"
                      >
                        <div className="space-y-1 truncate pr-2">
                          <p className="font-semibold text-slate-800 dark:text-slate-200 truncate">{sess.targetRole}</p>
                          <div className="flex items-center gap-2 text-[10px] text-muted-foreground font-medium">
                            <span className="bg-muted px-1.5 py-0.5 rounded">{sess.interviewType}</span>
                            <span className="bg-muted px-1.5 py-0.5 rounded">{sess.interviewMode}</span>
                            <span>{new Date(sess.createdAt).toLocaleDateString()}</span>
                          </div>
                        </div>
                        <span className={`font-bold shrink-0 text-sm ${getScoreColorClass(sess.overallScore)}`}>
                          {sess.overallScore}%
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

        </div>
      )}

      {/* 2. ACTIVE THREE-PANEL INTERVIEW ROOM */}
      {phase === "active" && activeSession && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-in fade-in duration-300">
          
          {/* LEFT PANEL: TIMELINE & PROGRESS NAVIGATOR (2 cols) */}
          <div className="lg:col-span-2 space-y-4">
            <Card className="border border-border/60 shadow-xs p-3.5 h-full flex flex-col justify-between bg-card/90">
              <div className="space-y-4">
                <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest block border-b border-border/40 pb-2">
                  Timeline
                </span>
                
                <div className="relative pl-4 border-l border-border/60 ml-2.5 py-1.5 space-y-6">
                  {activeSession.questions.map((q: any, idx: number) => {
                    const isCurrent = q.id === activeQuestion.id;
                    const isAnswered = q.userAnswer !== null;

                    return (
                      <div key={q.id} className="relative flex items-center">
                        {/* Dot indicator */}
                        <div
                          className={`absolute -left-[23px] w-4.5 h-4.5 rounded-full border-2 flex items-center justify-center text-[9px] font-bold transition-all ${
                            isCurrent
                              ? "bg-primary border-primary text-primary-foreground scale-110 shadow-xs"
                              : isAnswered
                              ? "bg-emerald-500 border-emerald-500 text-white"
                              : "bg-muted border-border/80 text-muted-foreground"
                          }`}
                        >
                          {idx + 1}
                        </div>

                        {/* Title text */}
                        <div className="pl-3 space-y-0.5">
                          <p className={`text-[11px] font-bold ${isCurrent ? "text-primary" : "text-slate-700 dark:text-slate-300"}`}>
                            Round {idx + 1}
                          </p>
                          {isAnswered && (
                            <span className="text-[9px] font-bold text-emerald-600 bg-emerald-50 dark:bg-emerald-950/20 px-1 rounded">
                              Score: {q.score}%
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="pt-4 border-t border-border/40 text-[10px] text-muted-foreground font-semibold leading-relaxed">
                Mode: <span className="text-slate-800 dark:text-slate-200">{activeSession.interviewMode}</span> <br />
                Language: <span className="text-slate-800 dark:text-slate-200">{selectedLanguage}</span>
              </div>
            </Card>
          </div>

          {/* MIDDLE PANEL: LIVE CONVERSATION AREA (7 cols) */}
          <div className="lg:col-span-7 space-y-4 flex flex-col justify-between">
            <Card className="border border-border/60 shadow-xs flex-grow flex flex-col justify-between backdrop-blur-xs bg-card/90 overflow-hidden min-h-[500px]">
              
              {/* Question / Context Banner */}
              <div className="p-3.5 bg-muted/30 border-b border-border/40 flex items-center justify-between text-xs">
                <span className="font-bold flex items-center gap-1.5">
                  <Cpu className="w-4 h-4 text-primary" /> Round {activeQuestion.order} of 5
                </span>
                
                {interviewMode === "Voice" && (
                  <Button
                    variant="outline"
                    size="sm"
                    className="font-bold text-[10px] h-7 px-2"
                    onClick={() => speakText(activeQuestion.question, selectedLanguage)}
                  >
                    <Volume2 className="w-3.5 h-3.5 mr-1" /> Re-play Audio
                  </Button>
                )}
              </div>

              {/* Message transcripts */}
              <div className="flex-grow p-4 space-y-5 overflow-y-auto max-h-[380px]">
                {activeSession.questions.map((q: any) => {
                  const isAnswered = q.userAnswer !== null;
                  const feedback = parseJsonObject(q.aiFeedback);
                  const isExpanded = expandedFeedbackId === q.id;

                  return (
                    <div key={q.id} className="space-y-3.5">
                      
                      {/* Q Message */}
                      <div className="flex items-start gap-3">
                        <div className="h-7 w-7 rounded-full bg-primary/10 text-primary flex items-center justify-center shrink-0">
                          <Cpu className="w-4 h-4" />
                        </div>
                        <div className="p-3.5 rounded-xl bg-card border border-border/40 max-w-[85%] shadow-xs text-xs text-slate-800 dark:text-slate-200 leading-relaxed font-medium">
                          {q.question}
                        </div>
                      </div>

                      {/* User Answer (with translation display if non-English) */}
                      {isAnswered && (
                        <div className="flex items-start gap-3 justify-end">
                          <div className="p-3.5 rounded-xl bg-primary text-primary-foreground max-w-[85%] shadow-xs text-xs leading-relaxed space-y-2">
                            {/* Original vs Translated bilingual container */}
                            {q.userLanguage && q.userLanguage !== "English" ? (
                              <div className="space-y-1">
                                <p className="text-[10px] font-bold text-primary-foreground/75 border-b border-primary-foreground/10 pb-1">
                                  Original [{q.userLanguage}]:
                                </p>
                                <p>{q.userAnswerOriginal}</p>
                                <p className="text-[10px] font-bold text-primary-foreground/75 border-b border-primary-foreground/10 pt-2 pb-1">
                                  English Translation:
                                </p>
                                <p className="italic">{q.userAnswerTranslated}</p>
                              </div>
                            ) : (
                              <p>{q.userAnswer}</p>
                            )}
                          </div>
                          <div className="h-7 w-7 rounded-full bg-primary text-primary-foreground flex items-center justify-center shrink-0 font-bold text-[10px]">
                            <User className="w-4 h-4" />
                          </div>
                        </div>
                      )}

                      {/* AI evaluation block */}
                      {isAnswered && Object.keys(feedback).length > 0 && (
                        <div className="pl-10 max-w-[85%]">
                          <div className="border border-border/60 rounded-xl overflow-hidden bg-card/65 shadow-xs">
                            <button
                              onClick={() => setExpandedFeedbackId(isExpanded ? null : q.id)}
                              className="w-full text-left p-3 flex justify-between items-center text-xs font-bold hover:bg-muted/30 transition-colors"
                            >
                              <span className="flex items-center gap-1.5 text-primary">
                                <Sparkles className="w-4 h-4" /> Real-time Diagnostic
                              </span>
                              <div className="flex items-center gap-3">
                                <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${getAccuracyColor(q.score)}`}>
                                  Score: {q.score}%
                                </span>
                                {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                              </div>
                            </button>

                            {isExpanded && (
                              <div className="p-4 border-t border-border/40 space-y-4 text-xs">
                                
                                {/* 6 gauges layout */}
                                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center" style={{ contentVisibility: "auto" }}>
                                  <div className="p-2 rounded bg-muted/40 border border-border/40">
                                    <label className="text-[9px] font-bold uppercase text-muted-foreground block tracking-wider">Problem Solving</label>
                                    <span className="font-bold text-slate-800 dark:text-slate-200">{feedback.problemSolvingScore || 70}%</span>
                                  </div>
                                  <div className="p-2 rounded bg-muted/40 border border-border/40">
                                    <label className="text-[9px] font-bold uppercase text-muted-foreground block tracking-wider">Completeness</label>
                                    <span className="font-bold text-slate-800 dark:text-slate-200">{feedback.completenessScore || 70}%</span>
                                  </div>
                                  <div className="p-2 rounded bg-muted/40 border border-border/40">
                                    <label className="text-[9px] font-bold uppercase text-muted-foreground block tracking-wider">Leadership</label>
                                    <span className="font-bold text-slate-800 dark:text-slate-200">{feedback.leadershipScore || 70}%</span>
                                  </div>
                                  <div className="p-2 rounded bg-muted/40 border border-border/40">
                                    <label className="text-[9px] font-bold uppercase text-muted-foreground block tracking-wider">Readiness</label>
                                    <span className="font-bold text-slate-800 dark:text-slate-200">{feedback.industryReadinessScore || 70}%</span>
                                  </div>
                                </div>

                                <div className="space-y-1.5">
                                  <strong>Strengths:</strong>
                                  <ul className="list-disc pl-4 space-y-0.5 text-muted-foreground leading-relaxed">
                                    {parseJsonArray(feedback.strengths).map((s, idx) => <li key={idx}>{s}</li>)}
                                  </ul>
                                </div>

                                <div className="space-y-1.5">
                                  <strong>Weaknesses:</strong>
                                  <ul className="list-disc pl-4 space-y-0.5 text-muted-foreground leading-relaxed">
                                    {parseJsonArray(feedback.weaknesses).map((w, idx) => <li key={idx}>{w}</li>)}
                                  </ul>
                                </div>

                                <div className="space-y-1.5">
                                  <strong>Improvements:</strong>
                                  <ul className="list-disc pl-4 space-y-0.5 text-muted-foreground leading-relaxed">
                                    {parseJsonArray(feedback.improvements).map((i, idx) => <li key={idx}>{i}</li>)}
                                  </ul>
                                </div>

                                <div className="p-3 bg-muted/30 rounded-lg space-y-1">
                                  <strong className="text-primary block">Suggested Sample response Strategy:</strong>
                                  <p className="text-muted-foreground leading-relaxed italic">{feedback.betterAnswerExample}</p>
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      )}

                    </div>
                  );
                })}
                <div ref={chatEndRef} />
              </div>

              {/* Active input actions panel */}
              <div className="p-4 border-t border-border/40 bg-card">
                {activeQuestion.userAnswer === null ? (
                  <form onSubmit={handleSubmitAnswer} className="space-y-3">
                    
                    {/* Speech / microphone recording controls */}
                    {activeSession.interviewMode === "Voice" && (
                      <div className="flex items-center justify-between p-2.5 rounded-lg bg-muted/35 border border-border/40">
                        <div className="flex items-center gap-3">
                          <Button
                            type="button"
                            variant={isListening ? "danger" : "outline"}
                            size="sm"
                            className="font-bold text-xs"
                            onClick={handleToggleListening}
                          >
                            {isListening ? (
                              <>
                                <MicOff className="w-3.5 h-3.5 mr-1.5 animate-pulse" /> Stop Recording
                              </>
                            ) : (
                              <>
                                <Mic className="w-3.5 h-3.5 mr-1.5" /> Start Speaking
                              </>
                            )}
                          </Button>

                          {isListening && (
                            <div className="flex items-center gap-1">
                              <span className="w-1.5 h-3 bg-primary rounded-full animate-bounce delay-75" />
                              <span className="w-1.5 h-4 bg-primary rounded-full animate-bounce delay-100" />
                              <span className="w-1.5 h-2 bg-primary rounded-full animate-bounce delay-150" />
                              <span className="text-[10px] text-muted-foreground ml-1.5 italic font-bold">Transcribing...</span>
                            </div>
                          )}
                        </div>

                        <span className="text-[10px] text-muted-foreground font-semibold">
                          Language: {selectedLanguage}
                        </span>
                      </div>
                    )}

                    <textarea
                      placeholder={activeSession.interviewMode === "Voice" ? "Speach transcripts will populate here, or type your answer..." : "Type your answer here..."}
                      value={answersMap[activeQuestion.id] || ""}
                      onChange={(e) => setAnswersMap({ ...answersMap, [activeQuestion.id]: e.target.value })}
                      className="flex min-h-[100px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-xs shadow-xs placeholder:text-muted-foreground focus-visible:outline-hidden focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 resize-none font-medium leading-relaxed"
                      disabled={isLoading}
                    />

                    <div className="flex justify-between items-center">
                      {error ? (
                        <span className="text-[11px] text-rose-500 flex items-center gap-1 font-semibold">
                          <AlertTriangle className="w-3.5 h-3.5 shrink-0" /> {error}
                        </span>
                      ) : (
                        <span className="text-[10px] text-muted-foreground font-semibold">
                          TIP: Click speak, answer in {selectedLanguage}, and evaluate dynamically.
                        </span>
                      )}

                      <Button type="submit" disabled={isLoading} className="font-bold text-xs shadow-xs">
                        {isLoading ? (
                          <>
                            <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" /> Evaluating...
                          </>
                        ) : (
                          <>
                            Submit Response & Next <Send className="w-3.5 h-3.5 ml-1.5" />
                          </>
                        )}
                      </Button>
                    </div>
                  </form>
                ) : (
                  <div className="text-center p-3 text-xs text-muted-foreground italic font-semibold">
                    Preparing overall diagnostics...
                  </div>
                )}
              </div>

            </Card>
          </div>

          {/* RIGHT PANEL: REAL-TIME ANALYTICS & BREAKDOWN GAUGES (3 cols) */}
          <div className="lg:col-span-3 space-y-4">
            <Card className="border border-border/60 shadow-xs p-4 bg-card/90 h-full flex flex-col justify-between space-y-6">
              
              <div className="space-y-6">
                <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest block border-b border-border/40 pb-2">
                  Performance Analytics
                </span>

                {/* Circular overall tracker */}
                <div className="relative w-28 h-28 mx-auto flex items-center justify-center">
                  <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                    <circle cx="50" cy="50" r="40" className="stroke-muted" strokeWidth="7" fill="transparent" />
                    <circle
                      cx="50"
                      cy="50"
                      r="40"
                      className="stroke-primary"
                      strokeWidth="7"
                      fill="transparent"
                      strokeDasharray={2 * Math.PI * 40}
                      strokeDashoffset={safeStrokeDashoffset(
                        (safeNumeric(getSecondaryAvg("technicalScore"), 0) +
                          safeNumeric(getSecondaryAvg("communicationScore"), 0) +
                          safeNumeric(getSecondaryAvg("confidenceScore"), 0)) / 3,
                        40,
                        100,
                        0
                      )}
                      strokeLinecap="round"
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                    <span className="text-2xl font-black text-foreground font-sans leading-none">
                      {Math.round((getSecondaryAvg("technicalScore") + getSecondaryAvg("communicationScore") + getSecondaryAvg("confidenceScore")) / 3)}%
                    </span>
                    <span className="text-[8px] font-bold text-muted-foreground uppercase tracking-widest mt-1">
                      Avg Score
                    </span>
                  </div>
                </div>

                {/* Breakdown Gauges */}
                <div className="space-y-3.5 pt-2" style={{ contentVisibility: "auto" }}>
                  
                  {/* Technical */}
                  <div className="space-y-1">
                    <div className="flex justify-between text-[10px] font-bold">
                      <span className="text-slate-700 dark:text-slate-300">Technical Depth</span>
                      <span className="text-primary">{getSecondaryAvg("technicalScore")}%</span>
                    </div>
                    <div className="w-full bg-muted h-1.5 rounded-full overflow-hidden">
                      <div className="h-full bg-primary rounded-full transition-all duration-300" style={{ width: `${getSecondaryAvg("technicalScore")}%` }} />
                    </div>
                  </div>

                  {/* Communication */}
                  <div className="space-y-1">
                    <div className="flex justify-between text-[10px] font-bold">
                      <span className="text-slate-700 dark:text-slate-300">Communication</span>
                      <span className="text-primary">{getSecondaryAvg("communicationScore")}%</span>
                    </div>
                    <div className="w-full bg-muted h-1.5 rounded-full overflow-hidden">
                      <div className="h-full bg-primary rounded-full transition-all duration-300" style={{ width: `${getSecondaryAvg("communicationScore")}%` }} />
                    </div>
                  </div>

                  {/* Confidence */}
                  <div className="space-y-1">
                    <div className="flex justify-between text-[10px] font-bold">
                      <span className="text-slate-700 dark:text-slate-300">Confidence</span>
                      <span className="text-primary">{getSecondaryAvg("confidenceScore")}%</span>
                    </div>
                    <div className="w-full bg-muted h-1.5 rounded-full overflow-hidden">
                      <div className="h-full bg-primary rounded-full transition-all duration-300" style={{ width: `${getSecondaryAvg("confidenceScore")}%` }} />
                    </div>
                  </div>

                  {/* Problem Solving */}
                  <div className="space-y-1">
                    <div className="flex justify-between text-[10px] font-bold">
                      <span className="text-slate-700 dark:text-slate-300">Problem Solving</span>
                      <span className="text-primary">{getSecondaryAvg("problemSolvingScore")}%</span>
                    </div>
                    <div className="w-full bg-muted h-1.5 rounded-full overflow-hidden">
                      <div className="h-full bg-primary rounded-full transition-all duration-300" style={{ width: `${getSecondaryAvg("problemSolvingScore")}%` }} />
                    </div>
                  </div>

                </div>
              </div>

              <div className="text-[10px] p-2.5 rounded bg-muted/40 border border-border/40 text-muted-foreground leading-relaxed font-medium">
                ⚡ <strong>Adaptive Difficulty:</strong> Question complexity adjusts dynamically based on the performance of prior rounds.
              </div>
            </Card>
          </div>

        </div>
      )}

      {/* 3. FINAL RESULTS SCREEN */}
      {phase === "final" && activeSession && (
        <div className="space-y-6 animate-in fade-in duration-300">
          
          {/* Circular overall summary card & breakdown split */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
            
            {/* Overall summaries */}
            <Card className="border border-border/60 shadow-xs md:col-span-5 flex flex-col justify-between bg-card/90">
              <CardHeader className="pb-2 border-b border-border/40">
                <CardTitle className="text-sm font-bold flex items-center gap-2">
                  <Award className="w-4.5 h-4.5 text-primary" /> Interview Performance Metrics
                </CardTitle>
                <CardDescription className="text-xs">Role: {activeSession.targetRole}</CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col items-center justify-center p-6 space-y-4">
                <div className="relative w-36 h-36">
                  <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                    <circle cx="50" cy="50" r="40" className="stroke-muted" strokeWidth="8" fill="transparent" />
                    <circle
                      cx="50"
                      cy="50"
                      r="40"
                      className="stroke-primary"
                      strokeWidth="8"
                      fill="transparent"
                      strokeDasharray={2 * Math.PI * 40}
                      strokeDashoffset={safeStrokeDashoffset(activeSession?.overallScore, 40, 100, 0)}
                      strokeLinecap="round"
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                    <span className="text-3xl font-black text-foreground font-sans leading-none">
                      {activeSession.overallScore}%
                    </span>
                    <span className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest mt-1">
                      Readiness Score
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-3 text-xs text-muted-foreground font-semibold">
                  <span className="bg-muted px-2 py-0.5 rounded">{activeSession.interviewType}</span>
                  <span className="bg-muted px-2 py-0.5 rounded">{activeSession.interviewMode} Mode</span>
                </div>
              </CardContent>
            </Card>

            {/* Split cards */}
            <div className="md:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-4">
              
              {/* Technical */}
              <Card className="border border-border/60 shadow-xs p-4 flex flex-col justify-between text-center bg-card/90" style={{ contentVisibility: "auto" }}>
                <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest block">Technical Depth</span>
                <span className={`text-2xl font-black font-sans my-2 ${getScoreColorClass(activeSession.technicalScore)}`}>
                  {activeSession.technicalScore}%
                </span>
                <div className="w-full bg-muted h-1.5 rounded-full overflow-hidden">
                  <div className={`h-full rounded-full ${getScoreBgClass(activeSession.technicalScore)}`} style={{ width: `${activeSession.technicalScore}%` }} />
                </div>
              </Card>

              {/* Communication */}
              <Card className="border border-border/60 shadow-xs p-4 flex flex-col justify-between text-center bg-card/90" style={{ contentVisibility: "auto" }}>
                <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest block">Communication</span>
                <span className={`text-2xl font-black font-sans my-2 ${getScoreColorClass(activeSession.communicationScore)}`}>
                  {activeSession.communicationScore}%
                </span>
                <div className="w-full bg-muted h-1.5 rounded-full overflow-hidden">
                  <div className={`h-full rounded-full ${getScoreBgClass(activeSession.communicationScore)}`} style={{ width: `${activeSession.communicationScore}%` }} />
                </div>
              </Card>

              {/* Confidence */}
              <Card className="border border-border/60 shadow-xs p-4 flex flex-col justify-between text-center bg-card/90" style={{ contentVisibility: "auto" }}>
                <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest block">Confidence</span>
                <span className={`text-2xl font-black font-sans my-2 ${getScoreColorClass(activeSession.confidenceScore)}`}>
                  {activeSession.confidenceScore}%
                </span>
                <div className="w-full bg-muted h-1.5 rounded-full overflow-hidden">
                  <div className={`h-full rounded-full ${getScoreBgClass(activeSession.confidenceScore)}`} style={{ width: `${activeSession.confidenceScore}%` }} />
                </div>
              </Card>

            </div>

          </div>

          {/* Diagnostic list */}
          <Card className="border border-border/60 shadow-xs bg-card/90">
            <CardHeader className="pb-3 border-b border-border/40">
              <CardTitle className="text-sm font-bold flex items-center gap-2">
                <Compass className="w-4.5 h-4.5 text-primary" /> Question-by-Question Session Diagnostics
              </CardTitle>
            </CardHeader>
            <CardContent className="divide-y divide-border/40 p-0">
              {activeSession.questions.map((q: any, idx: number) => {
                const feedback = parseJsonObject(q.aiFeedback);
                return (
                  <div key={q.id} className="p-4.5 space-y-3.5 text-xs">
                    
                    {/* Header info */}
                    <div className="flex justify-between items-start gap-4">
                      <div className="space-y-1">
                        <span className="font-bold text-primary block leading-relaxed">
                          Round {idx + 1}: {q.question}
                        </span>
                        
                        {/* Display original speech if different than translation */}
                        {q.userLanguage && q.userLanguage !== "English" ? (
                          <div className="mt-2.5 p-3 rounded-lg border border-border/40 bg-muted/20 space-y-1.5">
                            <p className="text-[10px] text-muted-foreground font-bold">
                              Original Answer [{q.userLanguage}]:
                            </p>
                            <p className="font-medium text-slate-800 dark:text-slate-200">"{q.userAnswerOriginal}"</p>
                            <p className="text-[10px] text-muted-foreground font-bold pt-1">
                              English Translation:
                            </p>
                            <p className="font-medium text-slate-800 dark:text-slate-200 italic">"{q.userAnswerTranslated}"</p>
                          </div>
                        ) : (
                          <p className="mt-2 text-slate-700 dark:text-slate-300 leading-relaxed italic bg-muted/25 p-3 rounded border border-border/30">
                            Answer: "{q.userAnswer || "(No answer recorded)"}"
                          </p>
                        )}
                      </div>

                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold shrink-0 ${getAccuracyColor(q.score)}`}>
                        Score: {q.score}%
                      </span>
                    </div>

                    {/* Breakdown metrics lists */}
                    {Object.keys(feedback).length > 0 && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-3.5 border-t border-border/20 text-muted-foreground leading-relaxed">
                        
                        <div className="space-y-2">
                          <div>
                            <strong className="text-slate-800 dark:text-slate-200 block mb-0.5">Strengths:</strong>
                            <p className="text-[11px]">👍 {parseJsonArray(feedback.strengths).join(", ") || "No specific strengths logged."}</p>
                          </div>
                          <div>
                            <strong className="text-slate-800 dark:text-slate-200 block mb-0.5">Missing Gaps:</strong>
                            <p className="text-[11px]">⚠️ {parseJsonArray(feedback.weaknesses).join(", ") || "No major gaps identified."}</p>
                          </div>
                        </div>

                        <div className="space-y-2">
                          <div>
                            <strong className="text-slate-800 dark:text-slate-200 block mb-0.5">Actionable Improvements:</strong>
                            <p className="text-[11px]">💡 {parseJsonArray(feedback.improvements).join(", ") || "Maintain current level."}</p>
                          </div>
                          <div className="p-2.5 rounded bg-muted/30 border border-border/40">
                            <strong className="text-primary block text-[10px] mb-0.5">Expected Concepts:</strong>
                            <span className="text-[10px] text-slate-700 dark:text-slate-300">{feedback.expectedConcepts}</span>
                          </div>
                        </div>

                      </div>
                    )}
                  </div>
                );
              })}
            </CardContent>
          </Card>

          {/* Reset buttons */}
          <div className="flex justify-end gap-3">
            <Button variant="outline" className="font-bold text-xs" onClick={() => setPhase("setup")}>
              Back to Simulator Setup
            </Button>
            <Button className="font-bold text-xs" onClick={() => {
              // Direct rerun setup trigger
              setPhase("setup");
            }}>
              Start New Copilot Session <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
            </Button>
          </div>

        </div>
      )}

    </div>
  );
}
