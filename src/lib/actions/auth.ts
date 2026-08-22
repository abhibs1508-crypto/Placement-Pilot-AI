"use server";

import bcrypt from "bcrypt";
import { AuthError } from "next-auth";
import { db } from "@/db/client";
import { signIn, signOut } from "@/auth";
import { RegisterSchema, LoginSchema, RegisterInput, LoginInput } from "@/lib/validations/auth";

/**
 * Helper to determine if an error is a Next.js redirect control signal.
 * Next.js redirect() throws a special error to trigger navigation.
 */
function isRedirectError(error: any): boolean {
  return (
    error instanceof Error &&
    (error.message === "NEXT_REDIRECT" ||
      (typeof (error as any).digest === "string" &&
        (error as any).digest.startsWith("NEXT_REDIRECT")))
  );
}

/**
 * Server action to register a new user in the MySQL database.
 */
export async function registerUser(input: RegisterInput) {
  try {
    // 1. Perform server-side validation
    const parsed = RegisterSchema.safeParse(input);
    if (!parsed.success) {
      return { success: false, error: parsed.error.issues[0]?.message || "Invalid input data" };
    }

    const { name, email, password } = parsed.data;
    const normalizedEmail = email.toLowerCase().trim();

    // 2. Check if user already exists
    const existingUser = await db.user.findUnique({
      where: { email: normalizedEmail },
    });

    if (existingUser) {
      return { success: false, error: "Email is already registered" };
    }

    // 3. Hash the password with 12 salt rounds
    const hashedPassword = await bcrypt.hash(password, 12);

    // 4. Create the user record in database
    await db.user.create({
      data: {
        name,
        email: normalizedEmail,
        password: hashedPassword,
        role: "STUDENT", // Default student role
        profile: {
          create: {} // Automatically create a blank Profile
        }
      },
    });

    return { success: true, message: "Registration successful! Redirecting to login..." };
  } catch (error: any) {
    console.error("User registration failed:", error);
    return { success: false, error: error.message || "An unexpected error occurred during registration" };
  }
}

/**
 * Server action to log in a user.
 */
export async function loginUser(input: LoginInput) {
  try {
    // 1. Validate credentials
    const parsed = LoginSchema.safeParse(input);
    if (!parsed.success) {
      return { success: false, error: parsed.error.issues[0]?.message || "Invalid input data" };
    }

    const { email, password } = parsed.data;

    // 2. Trigger Auth.js credentials sign-in
    await signIn("credentials", {
      email: email.toLowerCase().trim(),
      password,
      redirectTo: "/dashboard",
    });

    return { success: true };
  } catch (error: any) {
    // Auth.js redirects by throwing special RedirectError exceptions.
    // We must allow these exceptions to bubble up to Next.js so it handles the redirect.
    if (isRedirectError(error)) {
      throw error;
    }

    if (error instanceof AuthError) {
      switch (error.type) {
        case "CredentialsSignin":
          return { success: false, error: "Invalid email or password" };
        default:
          return { success: false, error: "Authentication failed" };
      }
    }

    console.error("Login failed:", error);
    return { success: false, error: "An unexpected error occurred during login" };
  }
}

/**
 * Server action to log out the user and destroy the active session.
 */
export async function logoutUser() {
  try {
    await signOut({ redirectTo: "/login" });
  } catch (error) {
    if (isRedirectError(error)) {
      throw error;
    }
    console.error("Logout failed:", error);
  }
}
