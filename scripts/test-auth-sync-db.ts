import "dotenv/config";
import assert from "node:assert/strict";
import { db } from "../src/db/client";

async function runIntegrationTest() {
  const uniqueSuffix = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const testEmail = `auth-sync-test-${uniqueSuffix}@example.com`;
  const testUid = `test-firebase-uid-${uniqueSuffix}`;

  console.log("Running Supabase PostgreSQL user-sync CRUD integration test...");

  try {
    // 1. New user + profile creation (mirrors POST /api/auth/sync new-user path)
    const created = await db.user.create({
      data: {
        firebaseUid: testUid,
        email: testEmail,
        fullName: "Auth Sync Test User",
        name: "Auth Sync Test User",
        avatar: null,
        role: "STUDENT",
        profile: {
          create: {},
        },
      },
      include: { profile: true },
    });

    assert.ok(created.id, "Created user should have UUID id");
    assert.equal(created.firebaseUid, testUid);
    assert.equal(created.email, testEmail);
    assert.ok(created.profile?.id, "Created user should have a Profile row");
    console.log("PASS: New user + Profile created in Supabase PostgreSQL");

    // 2. Lookup by firebaseUid or email (mirrors POST /api/auth/sync returning-user path)
    const found = await db.user.findFirst({
      where: {
        OR: [{ firebaseUid: testUid }, { email: testEmail }],
      },
    });
    assert.equal(found?.id, created.id, "Lookup should return the created user");
    console.log("PASS: Returning user lookup succeeded");

    // 3. Update existing user without duplicating Profile
    const updated = await db.user.update({
      where: { id: created.id },
      data: {
        fullName: "Updated Test User",
      },
    });
    assert.equal(updated.fullName, "Updated Test User");

    const profileCount = await db.profile.count({
      where: { userId: created.id },
    });
    assert.equal(profileCount, 1, "User must have exactly 1 Profile row");
    console.log("PASS: Existing user updated with no duplicate Profile");
  } finally {
    // 4. Clean up isolated test record (cascade deletes Profile)
    await db.user.deleteMany({
      where: { firebaseUid: testUid },
    });
    await db.$disconnect();
    console.log("PASS: Isolated test record cleaned up");
  }
}

runIntegrationTest().catch((err) => {
  console.error("Supabase user-sync integration test failed:", err);
  process.exit(1);
});
