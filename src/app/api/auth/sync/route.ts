import { NextResponse } from "next/server";
import { db } from "@/db/client";
import { cookies } from "next/headers";
import {
  FirebaseConfigError,
  FirebaseTokenError,
  FirebaseVerificationUnavailableError,
  VerifiedFirebaseToken,
  verifyFirebaseIdToken,
} from "@/lib/firebase-token";

/**
 * POST /api/auth/sync
 *
 * Synchronises a Firebase-authenticated user with the Supabase PostgreSQL database
 * and issues the `pp_session` HTTP-only session cookie.
 *
 * Accepts the Firebase ID token via `Authorization: Bearer <token>` or `body.idToken`.
 * Verifies the RS256 signature, issuer, audience, and expiry against Google's
 * Secure Token Service JWKS.
 */
export async function POST(request: Request) {
  // 1. Parse request body (optional if token is supplied in Authorization header)
  let body: {
    idToken?: string;
    fullName?: string;
    avatar?: string;
  } = {};

  try {
    const rawText = await request.text();
    if (rawText.trim().length > 0) {
      body = JSON.parse(rawText);
    }
  } catch {
    return NextResponse.json(
      { success: false, error: "Invalid JSON body" },
      { status: 400 }
    );
  }

  // 2. Extract Firebase ID token (prefer Authorization header, fallback to body.idToken)
  const authHeader = request.headers.get("authorization");
  const bearerToken =
    authHeader && authHeader.toLowerCase().startsWith("bearer ")
      ? authHeader.slice(7).trim()
      : undefined;

  const idToken = bearerToken || body.idToken?.trim();

  if (!idToken) {
    return NextResponse.json(
      { success: false, error: "Missing Firebase ID token" },
      { status: 401 }
    );
  }

  // 3. Verify Firebase ID token server-side
  let payload: VerifiedFirebaseToken;
  try {
    payload = await verifyFirebaseIdToken(idToken);
  } catch (err) {
    if (err instanceof FirebaseConfigError) {
      console.error("[Sync] Server Firebase configuration error:", err.message);
      return NextResponse.json(
        {
          success: false,
          error: "Authentication service is misconfigured on the server.",
        },
        { status: 500 }
      );
    }

    if (err instanceof FirebaseVerificationUnavailableError) {
      console.error("[Sync] Firebase JWKS fetch unavailable:", err.message);
      return NextResponse.json(
        {
          success: false,
          error: "Unable to verify authentication right now. Please try again.",
        },
        { status: 503 }
      );
    }

    const reason =
      err instanceof FirebaseTokenError ? err.message : "Invalid Firebase ID token";
    console.warn("[Sync] Token verification rejected:", reason);
    return NextResponse.json(
      {
        success: false,
        error: "Authentication token is invalid or expired. Please sign in again.",
      },
      { status: 401 }
    );
  }

  const verifiedUid = payload.sub;
  const verifiedEmail = payload.email ?? "";

  if (!verifiedEmail) {
    return NextResponse.json(
      { success: false, error: "Firebase account has no associated email" },
      { status: 400 }
    );
  }

  const normalizedEmail = verifiedEmail.toLowerCase().trim();
  const effectiveName =
    body.fullName || payload.name || normalizedEmail.split("@")[0];
  const effectiveAvatar = body.avatar || payload.picture || null;

  // 4. Database upsert in Supabase PostgreSQL
  try {
    let user = await db.user.findFirst({
      where: {
        OR: [{ firebaseUid: verifiedUid }, { email: normalizedEmail }],
      },
    });

    if (!user) {
      try {
        user = await db.user.create({
          data: {
            firebaseUid: verifiedUid,
            email: normalizedEmail,
            fullName: effectiveName,
            name: effectiveName,
            avatar: effectiveAvatar,
            role: "STUDENT",
            profile: {
              create: {},
            },
          },
        });
      } catch (createErr: unknown) {
        // Handle concurrent first-login race condition (P2002 unique violation)
        const prismaCode =
          typeof createErr === "object" &&
          createErr !== null &&
          "code" in createErr
            ? (createErr as { code?: string }).code
            : undefined;

        if (prismaCode === "P2002") {
          user = await db.user.findFirst({
            where: {
              OR: [{ firebaseUid: verifiedUid }, { email: normalizedEmail }],
            },
          });
          if (!user) {
            throw createErr;
          }
        } else {
          throw createErr;
        }
      }
    } else {
      user = await db.user.update({
        where: { id: user.id },
        data: {
          firebaseUid: user.firebaseUid ?? verifiedUid,
          fullName: user.fullName || effectiveName,
          name: user.name || effectiveName,
          avatar: user.avatar || effectiveAvatar,
        },
      });

      const existingProfile = await db.profile.findUnique({
        where: { userId: user.id },
      });
      if (!existingProfile) {
        await db.profile.create({ data: { userId: user.id } });
      }
    }

    // 5. Issue HTTP-only session cookie
    const sessionUser = {
      id: user.id,
      firebaseUid: user.firebaseUid,
      email: user.email,
      name: user.name,
      fullName: user.fullName,
      avatar: user.avatar,
      role: user.role,
    };

    const cookieStore = await cookies();
    cookieStore.set("pp_session", JSON.stringify(sessionUser), {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 30 * 24 * 60 * 60, // 30 days
      path: "/",
    });

    return NextResponse.json({ success: true, user: sessionUser });
  } catch (error: unknown) {
    // Log database failures separately; never return HTTP 401 for DB errors.
    console.error("[Sync POST] Database operation failed:", error);

    const errMsg =
      error instanceof Error ? error.message : String(error ?? "");
    const isConnectionError =
      errMsg.includes("pool timeout") ||
      errMsg.includes("timeout exceeded") ||
      errMsg.includes("Connection terminated") ||
      errMsg.includes("ECONNREFUSED") ||
      errMsg.includes("ECONNRESET") ||
      errMsg.includes("ETIMEDOUT") ||
      errMsg.includes("SSL") ||
      errMsg.includes("tls");

    const clientMessage = isConnectionError
      ? "Service temporarily unavailable. Please try again in a moment."
      : "An error occurred while setting up your account. Please try again.";

    return NextResponse.json(
      { success: false, error: clientMessage },
      { status: 500 }
    );
  }
}
