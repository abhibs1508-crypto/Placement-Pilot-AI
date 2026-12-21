import { createRemoteJWKSet, jwtVerify, errors as joseErrors } from "jose";

const FIREBASE_JWKS_URL = new URL(
  "https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com"
);

const firebaseJWKS = createRemoteJWKSet(FIREBASE_JWKS_URL);

export interface VerifiedFirebaseToken {
  sub: string;
  email?: string;
  name?: string;
  picture?: string;
  aud: string;
  iss: string;
  exp: number;
  iat: number;
  auth_time?: number;
}

export class FirebaseConfigError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "FirebaseConfigError";
  }
}

export class FirebaseTokenError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "FirebaseTokenError";
  }
}

export class FirebaseVerificationUnavailableError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "FirebaseVerificationUnavailableError";
  }
}

/**
 * Verify a Firebase Auth ID token using Google's Secure Token Service JWKS.
 *
 * Follows Firebase's official third-party JWT verification specification:
 * - Signature: RS256 verified against Google's rotating public JWKs
 * - Issuer (`iss`): `https://securetoken.google.com/<projectId>`
 * - Audience (`aud`): `<projectId>`
 * - Subject (`sub`): non-empty string (<= 128 chars)
 * - Expiration (`exp`) and Issued-At (`iat`) with 30s clock-skew tolerance
 * - `auth_time`: must be in the past (if present)
 */
export async function verifyFirebaseIdToken(
  idToken: string
): Promise<VerifiedFirebaseToken> {
  const trimmed = idToken.trim();
  if (!trimmed || trimmed.split(".").length !== 3) {
    throw new FirebaseTokenError("Malformed Firebase ID token");
  }

  const projectId =
    process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID?.trim() ||
    process.env.FIREBASE_PROJECT_ID?.trim();

  if (!projectId) {
    throw new FirebaseConfigError(
      "NEXT_PUBLIC_FIREBASE_PROJECT_ID is not configured on the server"
    );
  }

  const expectedIssuer = `https://securetoken.google.com/${projectId}`;

  try {
    const { payload } = await jwtVerify(trimmed, firebaseJWKS, {
      issuer: expectedIssuer,
      audience: projectId,
      algorithms: ["RS256"],
      clockTolerance: 30,
    });

    if (
      typeof payload.sub !== "string" ||
      payload.sub.trim().length === 0 ||
      payload.sub.length > 128
    ) {
      throw new FirebaseTokenError("Firebase ID token has invalid subject");
    }

    const nowSec = Math.floor(Date.now() / 1000);
    if (
      typeof payload.auth_time === "number" &&
      payload.auth_time > nowSec + 30
    ) {
      throw new FirebaseTokenError("Firebase ID token auth_time is in the future");
    }

    return {
      sub: payload.sub,
      email: typeof payload.email === "string" ? payload.email : undefined,
      name: typeof payload.name === "string" ? payload.name : undefined,
      picture: typeof payload.picture === "string" ? payload.picture : undefined,
      aud: String(payload.aud),
      iss: String(payload.iss),
      exp: Number(payload.exp),
      iat: Number(payload.iat),
      auth_time:
        typeof payload.auth_time === "number" ? payload.auth_time : undefined,
    };
  } catch (err) {
    if (err instanceof FirebaseTokenError || err instanceof FirebaseConfigError) {
      throw err;
    }

    if (err instanceof joseErrors.JOSEError) {
      throw new FirebaseTokenError(
        `Firebase ID token verification failed (${err.code})`
      );
    }

    throw new FirebaseVerificationUnavailableError(
      "Unable to reach Firebase public key service"
    );
  }
}
