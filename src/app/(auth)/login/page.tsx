"use client";

import React, { useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Sparkles, ArrowRight, Loader2, AlertCircle } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { LoginSchema } from "@/lib/validations/auth";
import { loginUser } from "@/lib/actions/auth";

// Sub-component that reads search parameters and displays the form
function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") || "/dashboard";

  // Form field states
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // Status states
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    setFieldErrors({});

    const formData = { email, password };

    // 1. Client-side Zod validation
    const validation = LoginSchema.safeParse(formData);
    if (!validation.success) {
      setIsLoading(false);
      const errors: Record<string, string> = {};
      validation.error.issues.forEach((err) => {
        if (err.path[0]) {
          errors[err.path[0] as string] = err.message;
        }
      });
      setFieldErrors(errors);
      return;
    }

    // 2. Call server-side login action
    const response = await loginUser(validation.data);

    if (response && !response.success) {
      setIsLoading(false);
      setError(response.error || "Invalid email or password");
    } else {
      // Success. The server action handles redirect, but we force push
      // if it falls back or succeeds synchronously
      router.push(callbackUrl);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <CardContent className="space-y-4">
        {/* Global Error Banner */}
        {error && (
          <div className="flex items-center gap-2 p-3 text-xs bg-danger/10 border border-danger/30 text-danger rounded-lg">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Email Address */}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Email Address</label>
          <Input
            type="email"
            placeholder="john.doe@university.edu"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={isLoading}
            className={fieldErrors.email ? "border-danger focus-visible:ring-danger" : ""}
          />
          {fieldErrors.email && (
            <p className="text-xs text-danger font-medium mt-0.5">{fieldErrors.email}</p>
          )}
        </div>

        {/* Password */}
        <div className="space-y-1.5">
          <div className="flex justify-between items-center">
            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Password</label>
            <a href="#" className="text-xs text-primary hover:underline font-medium">Forgot?</a>
          </div>
          <Input
            type="password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={isLoading}
            className={fieldErrors.password ? "border-danger focus-visible:ring-danger" : ""}
          />
          {fieldErrors.password && (
            <p className="text-xs text-danger font-medium mt-0.5">{fieldErrors.password}</p>
          )}
        </div>

        <Button type="submit" className="w-full mt-2" size="lg" disabled={isLoading}>
          {isLoading ? (
            <span className="flex items-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin" /> Signing In...
            </span>
          ) : (
            <span className="flex items-center justify-center gap-2">
              Sign In <ArrowRight className="w-4 h-4" />
            </span>
          )}
        </Button>
      </CardContent>
    </form>
  );
}

// Default export wrapped in a Suspense boundary
export default function LoginPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-muted/30 p-4">
      <Card className="w-full max-w-md shadow-xl border border-border/80 bg-card">
        <CardHeader className="space-y-2 text-center">
          <div className="flex justify-center mb-2">
            <div className="bg-primary/10 p-2 rounded-lg">
              <Sparkles className="w-6 h-6 text-primary" />
            </div>
          </div>
          <CardTitle className="text-2xl font-bold font-heading">Sign In</CardTitle>
          <CardDescription>
            Enter your student credentials to access your pilot dashboard
          </CardDescription>
        </CardHeader>
        <Suspense fallback={
          <CardContent className="flex justify-center py-8">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </CardContent>
        }>
          <LoginForm />
        </Suspense>
        <CardFooter className="flex justify-center text-xs text-muted-foreground border-t border-border/40 mt-4 pt-4">
          <span>Don't have an account? </span>
          <Link href="/register" className="text-primary hover:underline font-medium ml-1">
            Sign up
          </Link>
        </CardFooter>
      </Card>
    </div>
  );
}
