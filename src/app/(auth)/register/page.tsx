"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Sparkles, ArrowRight, Loader2, AlertCircle, CheckCircle } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { RegisterSchema } from "@/lib/validations/auth";
import { registerUser } from "@/lib/actions/auth";

export default function RegisterPage() {
  const router = useRouter();
  
  // Form field states
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  // Status states
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    setSuccess(null);
    setFieldErrors({});

    const formData = { name, email, password, confirmPassword };

    // 1. Client-side Zod validation
    const validation = RegisterSchema.safeParse(formData);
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

    // 2. Call server-side registration action
    const response = await registerUser(validation.data);
    setIsLoading(false);

    if (!response.success) {
      setError(response.error || "Failed to register user");
    } else {
      setSuccess(response.message || "Registration successful!");
      // Redirect to login after 2 seconds
      setTimeout(() => {
        router.push("/login");
      }, 2000);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-muted/30 p-4">
      <Card className="w-full max-w-md shadow-xl border border-border/80 bg-card">
        <CardHeader className="space-y-2 text-center">
          <div className="flex justify-center mb-2">
            <div className="bg-primary/10 p-2 rounded-lg">
              <Sparkles className="w-6 h-6 text-primary" />
            </div>
          </div>
          <CardTitle className="text-2xl font-bold font-heading">Create Account</CardTitle>
          <CardDescription>
            Join PlacementPilot AI to accelerate your placement preparation
          </CardDescription>
        </CardHeader>
        <form onSubmit={handleSubmit}>
          <CardContent className="space-y-4">
            {/* Global Error Banner */}
            {error && (
              <div className="flex items-center gap-2 p-3 text-xs bg-danger/10 border border-danger/30 text-danger rounded-lg">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Global Success Banner */}
            {success && (
              <div className="flex items-center gap-2 p-3 text-xs bg-success/10 border border-success/30 text-success rounded-lg">
                <CheckCircle className="w-4 h-4 shrink-0" />
                <span>{success}</span>
              </div>
            )}

            {/* Full Name */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Full Name</label>
              <Input
                type="text"
                placeholder="John Doe"
                value={name}
                onChange={(e) => setName(e.target.value)}
                disabled={isLoading}
                className={fieldErrors.name ? "border-danger focus-visible:ring-danger" : ""}
              />
              {fieldErrors.name && (
                <p className="text-xs text-danger font-medium mt-0.5">{fieldErrors.name}</p>
              )}
            </div>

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
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Password</label>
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

            {/* Confirm Password */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Confirm Password</label>
              <Input
                type="password"
                placeholder="••••••••"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                disabled={isLoading}
                className={fieldErrors.confirmPassword ? "border-danger focus-visible:ring-danger" : ""}
              />
              {fieldErrors.confirmPassword && (
                <p className="text-xs text-danger font-medium mt-0.5">{fieldErrors.confirmPassword}</p>
              )}
            </div>

            <Button type="submit" className="w-full mt-2" size="lg" disabled={isLoading}>
              {isLoading ? (
                <span className="flex items-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin" /> Registering...
                </span>
              ) : (
                <span className="flex items-center justify-center gap-2">
                  Sign Up <ArrowRight className="w-4 h-4" />
                </span>
              )}
            </Button>
          </CardContent>
        </form>
        <CardFooter className="flex justify-center text-xs text-muted-foreground border-t border-border/40 mt-4 pt-4">
          <span>Already have an account? </span>
          <Link href="/login" className="text-primary hover:underline font-medium ml-1">
            Sign in
          </Link>
        </CardFooter>
      </Card>
    </div>
  );
}
