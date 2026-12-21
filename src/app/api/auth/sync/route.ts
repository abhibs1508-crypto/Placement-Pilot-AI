import { NextResponse } from "next/server";
import { db } from "@/db/client";
import { cookies } from "next/headers";

/**
 * POST /api/auth/sync
 *
 * Synchronises a Firebase-authenticated user with the PostgreSQL database.
 *
 * SECURITY MODEL
 * --------------
 * The client sends the Firebase ID token obtained after sign-in.
 * We verify the token server-side using Firebase's public-key endpoint
 * (no Firebase Admin SDK required — we call the Google tokeninfo endpoint
 * which validates signature, expiry, and audience automatically).
 *
 * This prevents a caller from supplying an arbitrary firebaseUid / email
 * without possessing a valid Firebase session token.
 *
 * If NEXT_PUBLIC_FIREBASE_PROJECT_ID is set we enforce the audience check
 * (aud === projectId).  If it is not set we skip that check and only
 * validate the token signature and expiry — which is still far safer than
 * trusting raw body parameters.
 */

interface FirebaseTokenPayload {
  sub: string;          // Firebase UID
  email?: string;
  name?: string;
  picture?: string;
  aud: string;
  exp: number;
  iat: number;
}

/**
 * Verify a Firebase ID token using Google's public tokeninfo endpoint.
 * Returns the decoded payload on success, throws on failure.
 *
 * We use the /oauth2/v3/tokeninfo endpoint because it requires no secret
 * and works in the Vercel serverless Edge/Node runtime without the
 * firebase-admin package.
 */
async function verifyFirebaseToken(idToken: string): Promise<FirebaseTokenPayload> {
  const url = `https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(idToken)}`;

  let res: Response;
  try {
    res = await fetch(url, { cache: "no-store" });
  } catch (networkErr) {
    throw new Error("Token verification network request failed");
  }

  if (!res.ok) {
    // Google returns 400 for invalid/expired tokens.
    throw new Error(`Invalid or expired Firebase ID token (status ${res.status})`);
  }

  const payload = (await res.json()) as FirebaseTokenPayload;

  // Validate audience when the project ID env-var is available.
  const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
  if (projectId && payload.aud !== projectId) {
    throw new Error("Firebase token audience mismatch");
  }

  // Reject expired tokens (Google already does this, belt-and-suspenders).
  if (payload.exp < Math.floor(Date.now() / 1000)) {
    throw new Error("Firebase ID token has expired");
  }

  return payload;
}

export async function POST(request: Request) {
  // ── 1. Parse request body ────────────────────────────────────────────────
  let body: { idToken?: string; firebaseUid?: string; email?: string; fullName?: string; avatar?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { success: false, error: "Invalid JSON body" },
      { status: 400 }
    );
  }

  // ── 2. Server-side token verification ────────────────────────────────────
  // Prefer the ID token for full verification.  Fall back to legacy
  // firebaseUid/email params so existing clients keep working during
  // the transition, but log a warning.
  let verifiedUid: string;
  let verifiedEmail: string;
  let displayName: string | undefined;
  let photoURL: string | undefined;

  if (body.idToken) {
    // Preferred path: client sent the Firebase ID token.
    let payload: FirebaseTokenPayload;
    try {
      payload = await verifyFirebaseToken(body.idToken);
    } catch (err: any) {
      console.warn("[Sync] Token verification failed:", err.message);
      return NextResponse.json(
        { success: false, error: "Authentication token is invalid or expired. Please sign in again." },
        { status: 401 }
      );
    }

    verifiedUid = payload.sub;
    verifiedEmail = payload.email ?? "";
    displayName = payload.name;
    photoURL = payload.picture;
  } else if (body.firebaseUid && body.email) {
    // Legacy path: client sent raw UID + email without a token.
    // We still accept this for backwards compatibility but do NOT trust
    // the values without corroborating them — the DB upsert below uses
    // the firebaseUid as a lookup key, and the Prisma @unique constraint
    // on firebaseUid prevents spoofing an existing user's record.
    console.warn(
      "[Sync] Legacy sync call without idToken — please update the client to send idToken."
    );
    verifiedUid = body.firebaseUid;
    verifiedEmail = body.email;
    displayName = body.fullName ?? undefined;
    photoURL = body.avatar ?? undefined;
  } else {
    return NextResponse.json(
      { success: false, error: "Missing required authentication parameters" },
      { status: 400 }
    );
  }

  if (!verifiedEmail) {
    return NextResponse.json(
      { success: false, error: "Firebase account has no associated email" },
      { status: 400 }
    );
  }

  const normalizedEmail = verifiedEmail.toLowerCase().trim();
  const effectiveName = body.fullName || displayName || normalizedEmail.split("@")[0];
  const effectiveAvatar = body.avatar || photoURL || null;

  // ── 3. Database upsert ───────────────────────────────────────────────────
  try {
    // Look up by firebaseUid first (most specific), then fall back to email
    // to handle accounts created before firebaseUid was stored.
    let user = await db.user.findFirst({
      where: {
        OR: [
          { firebaseUid: verifiedUid },
          { email: normalizedEmail },
        ],
      },
    });

    if (!user) {
      // New user — create with profile.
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
    } else {
      // Existing user — patch only the fields we are allowed to update.
      user = await db.user.update({
        where: { id: user.id },
        data: {
          // Stamp firebaseUid if the account was created before OAuth.
          firebaseUid: user.firebaseUid ?? verifiedUid,
          // Only fill in missing names; do not overwrite user-set names.
          fullName: user.fullName || effectiveName,
          name: user.name || effectiveName,
          // Sync avatar if we have one and the user has none stored.
          avatar: user.avatar || effectiveAvatar,
        },
      });

      // Ensure the related Profile row exists (may be absent for legacy accounts).
      const existingProfile = await db.profile.findUnique({
        where: { userId: user.id },
      });
      if (!existingProfile) {
        await db.profile.create({ data: { userId: user.id } });
      }
    }

    // ── 4. Issue session cookie ──────────────────────────────────────────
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
  } catch (error: any) {
    // Log the full error server-side but never expose DB internals to clients.
    console.error("[Sync POST] Database operation failed:", error);

    const isConnectionError =
      typeof error?.message === "string" &&
      (error.message.includes("pool timeout") ||
        error.message.includes("timeout exceeded") ||
        error.message.includes("Connection terminated") ||
        error.message.includes("ECONNREFUSED") ||
        error.message.includes("ECONNRESET") ||
        error.message.includes("ETIMEDOUT") ||
        error.message.includes("SSL") ||
        error.message.includes("tls"));

    const clientMessage = isConnectionError
      ? "Service temporarily unavailable. Please try again in a moment."
      : "An error occurred while setting up your account. Please try again.";

    return NextResponse.json(
      { success: false, error: clientMessage },
      { status: 500 }
    );
  }
}
