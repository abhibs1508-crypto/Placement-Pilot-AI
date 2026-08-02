"use client";

import React, { useState } from "react";
import {
  Bot,
  Send,
  Loader2,
  Sparkles,
  User,
  HelpCircle,
  MessageSquare
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { chatWithAgentAction } from "@/lib/actions/careerAgent";

interface AgentChatClientProps {
  userName: string;
}

export default function AgentChatClient({ userName }: AgentChatClientProps) {
  const [messages, setMessages] = useState<any[]>([
    {
      sender: "agent",
      text: `Hello ${userName}! I'm **Pilot AI**, your 24/7 Personal Career Mentor. I have full context of your resume ATS score, roadmap milestones, mock interview performance, and dream company targets. What would you like to focus on today?`
    }
  ]);
  const [input, setInput] = useState("");
  const [isSending, setIsSending] = useState(false);

  const quickPrompts = [
    "What should I learn today?",
    "How do I improve my Google readiness?",
    "What project should I build next?",
    "Review my roadmap progress."
  ];

  const handleSend = async (textToSend?: string) => {
    const query = textToSend || input;
    if (!query.trim()) return;

    const userMsg = { sender: "user", text: query };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsSending(true);

    try {
      const res = await chatWithAgentAction(query, messages);
      if (res.success && res.reply) {
        setMessages((prev) => [...prev, { sender: "agent", text: res.reply }]);
      } else {
        setMessages((prev) => [
          ...prev,
          { sender: "agent", text: "I encountered an issue analyzing your request. Please try again." }
        ]);
      }
    } catch (err) {
      console.error("Chat error:", err);
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Quick Prompts */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2">
        {quickPrompts.map((p, idx) => (
          <button
            key={idx}
            onClick={() => handleSend(p)}
            className="px-3 py-1.5 rounded-full border border-border/60 bg-muted/30 hover:bg-muted text-xs font-semibold text-muted-foreground hover:text-foreground shrink-0 transition-all"
          >
            💡 {p}
          </button>
        ))}
      </div>

      {/* Chat Conversation Box */}
      <Card className="border border-border/60 shadow-xs flex flex-col h-[580px] justify-between">
        <CardHeader className="pb-3 border-b border-border/40">
          <CardTitle className="text-sm font-bold flex items-center gap-2">
            <Bot className="w-4.5 h-4.5 text-primary" /> Persistent Copilot Chat
          </CardTitle>
          <CardDescription className="text-xs">
            Ask any questions regarding your resume, career roadmap, project choices, or interview strategy
          </CardDescription>
        </CardHeader>

        {/* Message History Container */}
        <CardContent className="flex-grow p-4 overflow-y-auto space-y-4 text-xs">
          {messages.map((m, idx) => (
            <div
              key={idx}
              className={`flex items-start gap-3 ${
                m.sender === "user" ? "flex-row-reverse" : ""
              }`}
            >
              <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                m.sender === "user" ? "bg-primary text-primary-foreground" : "bg-primary/10 text-primary"
              }`}>
                {m.sender === "user" ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
              </div>

              <div className={`p-3.5 rounded-2xl max-w-[80%] leading-relaxed ${
                m.sender === "user"
                  ? "bg-primary text-primary-foreground font-semibold"
                  : "bg-muted/40 border border-border/40 text-slate-800 dark:text-slate-200"
              }`}>
                {m.text}
              </div>
            </div>
          ))}

          {isSending && (
            <div className="flex items-center gap-2 text-xs text-muted-foreground italic">
              <Loader2 className="w-4 h-4 animate-spin text-primary" /> Pilot AI is analyzing your portfolio memory...
            </div>
          )}
        </CardContent>

        {/* Input Bar */}
        <div className="p-3 border-t border-border/40 bg-muted/20">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="flex items-center gap-2"
          >
            <input
              type="text"
              placeholder="Ask Pilot AI anything about your career..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-1 text-xs shadow-xs focus-visible:outline-hidden focus-visible:ring-1 focus-visible:ring-ring"
              disabled={isSending}
            />
            <Button type="submit" disabled={isSending} className="font-bold text-xs shrink-0 shadow-xs h-10">
              {isSending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            </Button>
          </form>
        </div>

      </Card>

    </div>
  );
}
