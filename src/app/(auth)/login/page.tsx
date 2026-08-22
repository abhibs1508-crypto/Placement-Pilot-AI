"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { CareerUniverseCanvas } from "@/components/auth/career-universe-canvas";
import { motion, AnimatePresence } from "framer-motion";
import { Eye, EyeOff, Lock, Mail, Sparkles, Loader2, ArrowRight, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function LoginPage() {
  const router = useRouter();
  const { loginWithGoogle, loginWithEmail, resetPassword, showToast } = useAuth();

  // Form states
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // Flow states
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isForgotMode, setIsForgotMode] = useState(false);
  
  // Forgot password states
  const [forgotEmail, setForgotEmail] = useState("");
  const [isResetSending, setIsResetSending] = useState(false);

  // Remember me loading
  useEffect(() => {
    const savedEmail = localStorage.getItem("pp_remember_email");
    if (savedEmail) {
      setEmail(savedEmail);
      setRememberMe(true);
    }
  }, []);

  const handleGoogleLogin = async () => {
    setIsLoading(true);
    setError(null);
    try {
      await loginWithGoogle();
      router.push("/dashboard");
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Google Authentication failed");
    } finally {
      setIsLoading(false);
    }
  };

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError("Please fill in all fields");
      return;
    }
    
    setIsLoading(true);
    setError(null);
    
    try {
      await loginWithEmail(email, password);
      
      // Save or remove email for Remember Me
      if (rememberMe) {
        localStorage.setItem("pp_remember_email", email);
      } else {
        localStorage.removeItem("pp_remember_email");
      }
      
      router.push("/dashboard");
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Invalid credentials");
    } finally {
      setIsLoading(false);
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!forgotEmail) {
      showToast("Please enter your email address", "error");
      return;
    }

    setIsResetSending(true);
    try {
      await resetPassword(forgotEmail);
      setIsForgotMode(false);
      setForgotEmail("");
    } catch (err: any) {
      console.error(err);
    } finally {
      setIsResetSending(false);
    }
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-[#050816] text-white relative overflow-hidden font-sans select-none">
      
      {/* Background ambient glows */}
      <div className="absolute top-[-10%] right-[-10%] w-[500px] h-[500px] bg-[#8B5CF6]/5 rounded-full blur-[120px] pointer-events-none z-0" />
      <div className="absolute bottom-[-10%] left-[-10%] w-[500px] h-[500px] bg-[#38BDF8]/5 rounded-full blur-[120px] pointer-events-none z-0" />

      {/* Left side: Career Journey Universe 3D Canvas */}
      <div className="hidden lg:block lg:col-span-7 h-full w-full relative border-r border-white/5 z-10">
        <CareerUniverseCanvas mode="login" />
        
        {/* Top Branding Logo */}
        <div className="absolute top-8 left-8 z-20 flex items-center gap-3">
          <div className="relative group">
            <div className="absolute -inset-1 rounded-xl bg-gradient-to-r from-[#38BDF8] to-[#8B5CF6] opacity-50 blur group-hover:opacity-75 transition-opacity" />
            <div className="bg-[#0B1120] p-2.5 rounded-xl border border-white/10 relative">
              <Sparkles className="w-5 h-5 text-[#38BDF8]" />
            </div>
          </div>
          <span className="font-heading font-extrabold text-lg tracking-wider bg-gradient-to-r from-white to-[#94A3B8] bg-clip-text text-transparent">
            PlacementPilot AI
          </span>
        </div>

        {/* Bottom Career Journey Indicator */}
        <div className="absolute bottom-8 left-8 z-20 flex items-center gap-2.5 font-mono text-[9px] font-bold tracking-widest text-slate-500 uppercase select-none">
          <span>Discover</span>
          <span className="text-slate-700">→</span>
          <span>Build</span>
          <span className="text-slate-700">→</span>
          <span>Prepare</span>
          <span className="text-slate-700">→</span>
          <span>Match</span>
          <span className="text-slate-700">→</span>
          <span>Interview</span>
          <span className="text-slate-700">→</span>
          <span className="text-[#10b981]">Get Placed</span>
        </div>
      </div>

      {/* Right side: Glassmorphism Auth Panel */}
      <div className="lg:col-span-5 h-screen w-full flex flex-col justify-between p-6 sm:p-10 lg:p-12 bg-[#050816]/40 backdrop-blur-3xl z-10 relative overflow-y-auto">
        
        {/* Header / Brand on mobile */}
        <div className="flex lg:hidden items-center gap-3 mb-6">
          <div className="bg-gradient-to-r from-[#38BDF8] to-[#8B5CF6] p-2 rounded-lg">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <span className="font-heading font-extrabold text-lg tracking-wider">
            PlacementPilot AI
          </span>
        </div>

        {/* Center Panel Container */}
        <div className="my-auto w-full max-w-sm mx-auto">
          <AnimatePresence mode="wait">
            {!isForgotMode ? (
              <motion.div
                key="login-form"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.35, ease: "easeOut" }}
                className="space-y-6"
              >
                {/* Titles */}
                <div className="space-y-2">
                  <h2 className="text-3xl font-extrabold tracking-tight font-heading bg-gradient-to-r from-white via-[#F1F5F9] to-[#94A3B8] bg-clip-text text-transparent">
                    Welcome Back
                  </h2>
                  <p className="text-sm font-medium text-slate-400">
                    Continue your journey toward placement success.
                  </p>
                </div>

                {/* Error Banner */}
                {error && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="p-3.5 text-xs font-semibold rounded-xl bg-red-500/10 border border-red-500/25 text-red-400 flex items-center gap-2.5"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-red-400 animate-pulse" />
                    <span>{error}</span>
                  </motion.div>
                )}

                {/* OAuth Login */}
                <Button
                  onClick={handleGoogleLogin}
                  disabled={isLoading}
                  className="w-full flex items-center justify-center gap-3 bg-white hover:bg-slate-100 text-slate-900 border border-slate-200 transition-all py-6 rounded-xl font-extrabold text-sm shadow-[0_4px_20px_rgba(255,255,255,0.05)] cursor-pointer"
                >
                  {isLoading ? (
                    <Loader2 className="w-5 h-5 animate-spin text-slate-600" />
                  ) : (
                    <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24">
                      <path
                        fill="#4285F4"
                        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                      />
                      <path
                        fill="#34A853"
                        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                      />
                      <path
                        fill="#FBBC05"
                        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                      />
                      <path
                        fill="#EA4335"
                        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                      />
                    </svg>
                  )}
                  <span>Continue with Google</span>
                </Button>

                {/* Divider */}
                <div className="flex items-center gap-3">
                  <div className="h-[1px] flex-1 bg-white/5" />
                  <span className="text-[10px] font-bold font-mono tracking-widest text-slate-500 uppercase">OR</span>
                  <div className="h-[1px] flex-1 bg-white/5" />
                </div>

                {/* Email Form */}
                <form onSubmit={handleEmailLogin} className="space-y-4">
                  
                  {/* Email Input */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Email Address</label>
                    <div className="relative">
                      <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                      <Input
                        type="email"
                        placeholder="you@university.edu"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        disabled={isLoading}
                        className="pl-10.5 bg-[#0B1120]/40 border-white/10 hover:border-white/15 focus:border-[#38BDF8]/60 focus:ring-1 focus:ring-[#38BDF8]/60 rounded-xl py-6 text-sm placeholder:text-slate-500 text-white transition-all w-full"
                      />
                    </div>
                  </div>

                  {/* Password Input */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Password</label>
                      <button
                        type="button"
                        onClick={() => setIsForgotMode(true)}
                        className="text-[10px] font-bold text-[#38BDF8] hover:text-[#22d3ee] hover:underline uppercase tracking-wider cursor-pointer"
                      >
                        Forgot?
                      </button>
                    </div>
                    <div className="relative">
                      <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                      <Input
                        type={showPassword ? "text" : "password"}
                        placeholder="••••••••"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        disabled={isLoading}
                        className="pl-10.5 pr-10 bg-[#0B1120]/40 border-white/10 hover:border-white/15 focus:border-[#38BDF8]/60 focus:ring-1 focus:ring-[#38BDF8]/60 rounded-xl py-6 text-sm placeholder:text-slate-500 text-white transition-all w-full"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white transition-colors cursor-pointer"
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  {/* Remember Me Checkbox */}
                  <div className="flex items-center gap-2 py-1">
                    <input
                      id="remember-me"
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="w-4 h-4 rounded bg-[#0b1120] border border-white/15 text-[#38BDF8] focus:ring-offset-0 focus:ring-1 focus:ring-[#38BDF8] cursor-pointer"
                    />
                    <label htmlFor="remember-me" className="text-xs text-slate-400 font-semibold cursor-pointer select-none">
                      Remember me for 30 days
                    </label>
                  </div>

                  {/* Submit Button */}
                  <Button
                    type="submit"
                    disabled={isLoading}
                    className="w-full mt-2 bg-gradient-to-r from-[#38BDF8] to-[#8B5CF6] text-white hover:opacity-90 font-bold py-6 rounded-xl text-sm transition-all shadow-[0_4px_20px_rgba(56,189,248,0.15)] flex items-center justify-center gap-2 cursor-pointer border-none"
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Signing In...</span>
                      </>
                    ) : (
                      <>
                        <span>Continue Journey</span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </Button>

                </form>
              </motion.div>
            ) : (
              <motion.div
                key="forgot-form"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.35, ease: "easeOut" }}
                className="space-y-6"
              >
                {/* Back button */}
                <button
                  onClick={() => {
                    setIsForgotMode(false);
                    setError(null);
                  }}
                  className="flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-white transition-colors cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Back to Sign In</span>
                </button>

                {/* Titles */}
                <div className="space-y-2">
                  <h2 className="text-3xl font-extrabold tracking-tight font-heading">
                    Reset Password
                  </h2>
                  <p className="text-sm font-medium text-slate-400">
                    We'll email you a magic link to securely restore access to your placement profile.
                  </p>
                </div>

                {/* Reset Form */}
                <form onSubmit={handleForgotPassword} className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Email Address</label>
                    <div className="relative">
                      <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                      <Input
                        type="email"
                        placeholder="you@university.edu"
                        value={forgotEmail}
                        onChange={(e) => setForgotEmail(e.target.value)}
                        disabled={isResetSending}
                        className="pl-10.5 bg-[#0B1120]/40 border-white/10 hover:border-white/15 focus:border-[#38BDF8]/60 focus:ring-1 focus:ring-[#38BDF8]/60 rounded-xl py-6 text-sm placeholder:text-slate-500 text-white transition-all w-full"
                      />
                    </div>
                  </div>

                  <Button
                    type="submit"
                    disabled={isResetSending}
                    className="w-full mt-2 bg-gradient-to-r from-[#38BDF8] to-[#8B5CF6] text-white hover:opacity-90 font-bold py-6 rounded-xl text-sm transition-all shadow-[0_4px_20px_rgba(56,189,248,0.15)] flex items-center justify-center gap-2 cursor-pointer border-none"
                  >
                    {isResetSending ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Sending Link...</span>
                      </>
                    ) : (
                      <span>Send Recovery Link</span>
                    )}
                  </Button>
                </form>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Footer */}
        <div className="text-center text-xs text-slate-500 pt-6">
          <span>New to PlacementPilot? </span>
          <Link href="/register" className="text-[#38BDF8] hover:text-[#22d3ee] hover:underline font-bold transition-all ml-0.5">
            Create an Account
          </Link>
        </div>

      </div>

    </div>
  );
}
