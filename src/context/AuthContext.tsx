"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut as fbSignOut,
  User as FirebaseUser,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  updateProfile,
  sendPasswordResetEmail
} from "firebase/auth";
import { auth, googleProvider } from "@/lib/firebase";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle2, AlertTriangle, Info, X } from "lucide-react";

export interface DBUser {
  id: string;
  firebaseUid: string;
  fullName: string | null;
  name: string | null;
  email: string;
  avatar: string | null;
  role: string;
  createdAt: string;
  updatedAt: string;
}

export interface ToastMessage {
  id: string;
  message: string;
  type: "success" | "error" | "info";
}

interface AuthContextType {
  user: FirebaseUser | null;
  dbUser: DBUser | null;
  loading: boolean;
  loginWithGoogle: () => Promise<void>;
  loginWithEmail: (email: string, password: string) => Promise<void>;
  registerWithEmail: (email: string, password: string, fullName: string) => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  logout: () => Promise<void>;
  showToast: (message: string, type?: "success" | "error" | "info") => void;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [dbUser, setDbUser] = useState<DBUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const showToast = (message: string, type: "success" | "error" | "info" = "info") => {
    const id = Math.random().toString(36).substr(2, 9);
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Sync Firebase user metadata to MySQL and get session cookie.
  // Sends the Firebase ID token so the server can verify the identity
  // server-side instead of trusting raw UID / email from the client.
  const syncUserSession = async (firebaseUser: FirebaseUser, customName?: string) => {
    try {
      // Obtain a fresh ID token (force-refresh ensures it is not stale).
      const idToken = await firebaseUser.getIdToken(/* forceRefresh */ false);

      const response = await fetch("/api/auth/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          idToken,
          // Also send display metadata so the server can use it even if the
          // token payload does not carry name / avatar (e.g. email sign-ups).
          fullName: customName || firebaseUser.displayName,
          avatar: firebaseUser.photoURL,
        }),
      });
      const data = await response.json();
      if (data.success) {
        setDbUser(data.user);
      } else {
        console.error("Database sync failed:", data.error);
        showToast(data.error || "Database sync failed", "error");
      }
    } catch (err) {
      console.error("Error during database sync:", err);
      showToast("Network error syncing database profile", "error");
    }
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      setUser(fbUser);
      if (fbUser) {
        await syncUserSession(fbUser);
      } else {
        setDbUser(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const loginWithGoogle = async () => {
    setLoading(true);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      if (result.user) {
        showToast(`Welcome, ${result.user.displayName}!`, "success");
      }
    } catch (error: any) {
      console.error("Google login failed:", error);
      showToast(error.message || "Google login failed", "error");
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const loginWithEmail = async (email: string, password: string) => {
    setLoading(true);
    try {
      const result = await signInWithEmailAndPassword(auth, email, password);
      if (result.user) {
        await syncUserSession(result.user);
        showToast("Welcome back!", "success");
      }
    } catch (error: any) {
      console.error("Email login failed:", error);
      let errorMsg = "Login failed. Please check your credentials.";
      if (
        error.code === "auth/invalid-credential" ||
        error.code === "auth/wrong-password" ||
        error.code === "auth/user-not-found"
      ) {
        errorMsg = "Invalid email or password";
      }
      showToast(errorMsg, "error");
      throw new Error(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  const registerWithEmail = async (email: string, password: string, fullName: string) => {
    setLoading(true);
    try {
      const result = await createUserWithEmailAndPassword(auth, email, password);
      if (result.user) {
        // Update display name in Firebase
        await updateProfile(result.user, {
          displayName: fullName,
        });
        
        // Sync user session immediately with MySQL and create profile
        await syncUserSession(result.user, fullName);
        showToast("Registration successful!", "success");
      }
    } catch (error: any) {
      console.error("Email registration failed:", error);
      let errorMsg = "Registration failed.";
      if (error.code === "auth/email-already-in-use") {
        errorMsg = "This email is already in use.";
      } else if (error.code === "auth/invalid-email") {
        errorMsg = "Invalid email address format.";
      } else if (error.code === "auth/weak-password") {
        errorMsg = "Password is too weak. Must be at least 6 characters.";
      }
      showToast(errorMsg, "error");
      throw new Error(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  const resetPassword = async (email: string) => {
    setLoading(true);
    try {
      await sendPasswordResetEmail(auth, email);
      showToast("Password reset link sent to your email", "success");
    } catch (error: any) {
      console.error("Password reset failed:", error);
      let errorMsg = "Failed to send reset link.";
      if (error.code === "auth/user-not-found") {
        errorMsg = "No account found with this email.";
      } else if (error.code === "auth/invalid-email") {
        errorMsg = "Invalid email address format.";
      }
      showToast(errorMsg, "error");
      throw new Error(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    setLoading(true);
    try {
      await fbSignOut(auth);
      await fetch("/api/auth/logout", { method: "POST" });
      setUser(null);
      setDbUser(null);
      showToast("Logged out successfully", "success");
    } catch (error: any) {
      console.error("Sign out failed:", error);
      showToast(error.message || "Logout failed", "error");
      throw error;
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthContext.Provider value={{ user, dbUser, loading, loginWithGoogle, loginWithEmail, registerWithEmail, resetPassword, logout, showToast }}>
      {children}

      {/* Render Toast Notifications */}
      <div className="fixed top-4 right-4 z-[9999] flex flex-col gap-2 max-w-sm w-full pointer-events-none">
        <AnimatePresence>
          {toasts.map((t) => (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, y: -20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.95 }}
              className="pointer-events-auto flex items-center justify-between p-4 rounded-xl border bg-[#0B1120]/90 border-white/10 shadow-lg backdrop-blur-md"
            >
              <div className="flex items-center gap-3">
                {t.type === "success" && <CheckCircle2 className="w-5 h-5 text-emerald-400" />}
                {t.type === "error" && <AlertTriangle className="w-5 h-5 text-rose-500" />}
                {t.type === "info" && <Info className="w-5 h-5 text-[#38BDF8]" />}
                <span className="text-xs font-semibold text-slate-100">{t.message}</span>
              </div>
              <button onClick={() => removeToast(t.id)} className="ml-4 text-slate-400 hover:text-white transition-colors">
                <X className="w-4 h-4" />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </AuthContext.Provider>
  );
}
