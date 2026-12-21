"use client";

import React, { createContext, useCallback, useEffect, useRef, useState } from "react";
import {
  onIdTokenChanged,
  signInWithPopup,
  signOut as fbSignOut,
  User as FirebaseUser,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  updateProfile,
  sendPasswordResetEmail,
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

  // Deduplicate concurrent /api/auth/sync calls and avoid redundant syncs for the same token.
  const syncInFlightRef = useRef<{ uid: string; promise: Promise<DBUser> } | null>(null);
  const lastSyncedTokenRef = useRef<string | null>(null);
  const dbUserRef = useRef<DBUser | null>(null);

  const showToast = useCallback(
    (message: string, type: "success" | "error" | "info" = "info") => {
      const id = Math.random().toString(36).substring(2, 11);
      setToasts((prev) => [...prev, { id, message, type }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4000);
    },
    []
  );

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  /**
   * Sync the Firebase user with PostgreSQL via /api/auth/sync.
   * Automatically retries once with a force-refreshed token if the server rejects
   * a stale cached token with HTTP 401.
   */
  const syncUserSession = useCallback(
    async (
      firebaseUser: FirebaseUser,
      customName?: string,
      options?: { forceRefresh?: boolean; skipIfTokenUnchanged?: boolean }
    ): Promise<DBUser> => {
      if (
        syncInFlightRef.current &&
        syncInFlightRef.current.uid === firebaseUser.uid
      ) {
        return syncInFlightRef.current.promise;
      }

      const runSync = async (): Promise<DBUser> => {
        const postSync = async (idToken: string) => {
          const response = await fetch("/api/auth/sync", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${idToken}`,
            },
            body: JSON.stringify({
              idToken,
              fullName: customName || firebaseUser.displayName,
              avatar: firebaseUser.photoURL,
            }),
          });
          const data = await response.json();
          return { status: response.status, ok: response.ok, data };
        };

        let idToken = await firebaseUser.getIdToken(Boolean(options?.forceRefresh));

        if (
          options?.skipIfTokenUnchanged &&
          lastSyncedTokenRef.current === idToken &&
          dbUserRef.current
        ) {
          // Already synced this exact token.
          return dbUserRef.current;
        }

        let result = await postSync(idToken);

        // If the cached token was rejected as expired/invalid, force-refresh once and retry.
        if (result.status === 401 && !options?.forceRefresh) {
          idToken = await firebaseUser.getIdToken(true);
          result = await postSync(idToken);
        }

        if (!result.ok || !result.data?.success) {
          const errMessage =
            result.data?.error || "Database sync failed. Please sign in again.";
          throw new Error(errMessage);
        }

        lastSyncedTokenRef.current = idToken;
        dbUserRef.current = result.data.user as DBUser;
        setDbUser(result.data.user);
        return result.data.user as DBUser;
      };

      const promise = runSync().finally(() => {
        if (syncInFlightRef.current?.promise === promise) {
          syncInFlightRef.current = null;
        }
      });

      syncInFlightRef.current = { uid: firebaseUser.uid, promise };
      return promise;
    },
    []
  );

  useEffect(() => {
    // onIdTokenChanged fires on sign-in, sign-out, and automatic hourly token refresh.
    const unsubscribe = onIdTokenChanged(auth, async (fbUser) => {
      setUser(fbUser);
      if (fbUser) {
        try {
          await syncUserSession(fbUser, undefined, {
            skipIfTokenUnchanged: true,
          });
        } catch (err: unknown) {
          const message =
            err instanceof Error ? err.message : "Database sync failed";
          console.error("Database sync failed:", message);
          showToast(message, "error");
        }
      } else {
        lastSyncedTokenRef.current = null;
        dbUserRef.current = null;
        setDbUser(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, [syncUserSession, showToast]);

  const loginWithGoogle = async () => {
    setLoading(true);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      if (result.user) {
        // Wait for /api/auth/sync to set pp_session before resolving so callers
        // can safely redirect to /dashboard immediately.
        await syncUserSession(result.user, undefined, { forceRefresh: false });
        showToast(
          `Welcome, ${result.user.displayName || result.user.email}!`,
          "success"
        );
      }
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : "Google login failed";
      console.error("Google login failed:", message);
      showToast(message, "error");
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
    } catch (error: unknown) {
      const code =
        typeof error === "object" && error !== null && "code" in error
          ? String((error as { code: unknown }).code)
          : "";
      let errorMsg =
        error instanceof Error
          ? error.message
          : "Login failed. Please check your credentials.";
      if (
        code === "auth/invalid-credential" ||
        code === "auth/wrong-password" ||
        code === "auth/user-not-found"
      ) {
        errorMsg = "Invalid email or password";
      }
      console.error("Email login failed:", errorMsg);
      showToast(errorMsg, "error");
      throw new Error(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  const registerWithEmail = async (
    email: string,
    password: string,
    fullName: string
  ) => {
    setLoading(true);
    try {
      const result = await createUserWithEmailAndPassword(auth, email, password);
      if (result.user) {
        await updateProfile(result.user, {
          displayName: fullName,
        });
        await syncUserSession(result.user, fullName, { forceRefresh: true });
        showToast("Registration successful!", "success");
      }
    } catch (error: unknown) {
      const code =
        typeof error === "object" && error !== null && "code" in error
          ? String((error as { code: unknown }).code)
          : "";
      let errorMsg =
        error instanceof Error ? error.message : "Registration failed.";
      if (code === "auth/email-already-in-use") {
        errorMsg = "This email is already in use.";
      } else if (code === "auth/invalid-email") {
        errorMsg = "Invalid email address format.";
      } else if (code === "auth/weak-password") {
        errorMsg = "Password is too weak. Must be at least 6 characters.";
      }
      console.error("Email registration failed:", errorMsg);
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
    } catch (error: unknown) {
      const code =
        typeof error === "object" && error !== null && "code" in error
          ? String((error as { code: unknown }).code)
          : "";
      let errorMsg = "Failed to send reset link.";
      if (code === "auth/user-not-found") {
        errorMsg = "No account found with this email.";
      } else if (code === "auth/invalid-email") {
        errorMsg = "Invalid email address format.";
      }
      console.error("Password reset failed:", errorMsg);
      showToast(errorMsg, "error");
      throw new Error(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    setLoading(true);
    try {
      lastSyncedTokenRef.current = null;
      dbUserRef.current = null;
      await fbSignOut(auth);
      await fetch("/api/auth/logout", { method: "POST" });
      setUser(null);
      setDbUser(null);
      showToast("Logged out successfully", "success");
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Logout failed";
      console.error("Sign out failed:", message);
      showToast(message, "error");
      throw error;
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        dbUser,
        loading,
        loginWithGoogle,
        loginWithEmail,
        registerWithEmail,
        resetPassword,
        logout,
        showToast,
      }}
    >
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
                {t.type === "success" && (
                  <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                )}
                {t.type === "error" && (
                  <AlertTriangle className="w-5 h-5 text-rose-500" />
                )}
                {t.type === "info" && (
                  <Info className="w-5 h-5 text-[#38BDF8]" />
                )}
                <span className="text-xs font-semibold text-slate-100">
                  {t.message}
                </span>
              </div>
              <button
                onClick={() => removeToast(t.id)}
                className="ml-4 text-slate-400 hover:text-white transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </AuthContext.Provider>
  );
}
