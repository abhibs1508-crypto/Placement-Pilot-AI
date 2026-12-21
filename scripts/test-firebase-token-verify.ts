import "dotenv/config";
import assert from "node:assert/strict";
import { generateKeyPair, SignJWT } from "jose";
import {
  FirebaseConfigError,
  FirebaseTokenError,
  verifyFirebaseIdToken,
} from "../src/lib/firebase-token";

async function runTests() {
  console.log("Running Firebase ID token verification tests...");

  // 1. Reject empty or malformed tokens
  await assert.rejects(
    () => verifyFirebaseIdToken(""),
    (err: unknown) => err instanceof FirebaseTokenError
  );
  await assert.rejects(
    () => verifyFirebaseIdToken("not-a-jwt"),
    (err: unknown) => err instanceof FirebaseTokenError
  );
  console.log("PASS: Empty and malformed tokens rejected with FirebaseTokenError");

  // 2. Reject when project ID is missing (FirebaseConfigError -> HTTP 500, not 401)
  const originalProjectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
  const originalServerProjectId = process.env.FIREBASE_PROJECT_ID;
  try {
    delete process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
    delete process.env.FIREBASE_PROJECT_ID;

    await assert.rejects(
      () => verifyFirebaseIdToken("aaa.bbb.ccc"),
      (err: unknown) => err instanceof FirebaseConfigError
    );
    console.log("PASS: Missing project ID raises FirebaseConfigError");
  } finally {
    if (originalProjectId !== undefined) {
      process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID = originalProjectId;
    }
    if (originalServerProjectId !== undefined) {
      process.env.FIREBASE_PROJECT_ID = originalServerProjectId;
    }
  }

  // 3. Reject an untrusted / forged RS256 JWT (unknown kid / not signed by Google STS)
  const projectId =
    process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "test-firebase-project";
  if (!process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID) {
    process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID = projectId;
  }

  const { privateKey } = await generateKeyPair("RS256");
  const forgedJwt = await new SignJWT({
    email: "attacker@example.com",
    auth_time: Math.floor(Date.now() / 1000) - 10,
  })
    .setProtectedHeader({ alg: "RS256", kid: "forged-key-id" })
    .setIssuer(`https://securetoken.google.com/${projectId}`)
    .setAudience(projectId)
    .setSubject("forged-uid-123")
    .setIssuedAt()
    .setExpirationTime("1h")
    .sign(privateKey);

  await assert.rejects(
    () => verifyFirebaseIdToken(forgedJwt),
    (err: unknown) => err instanceof FirebaseTokenError
  );
  console.log("PASS: Forged RS256 JWT rejected against live Google JWKS");

  console.log("All Firebase token verification tests passed.");
}

runTests().catch((err) => {
  console.error("Test suite failed:", err);
  process.exit(1);
});
