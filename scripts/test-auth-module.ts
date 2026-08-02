import "dotenv/config";
import bcrypt from "bcrypt";
import { RegisterSchema, LoginSchema } from "../src/lib/validations/auth";
import { authConfig } from "../src/auth";

// Define a styled report output helper
const logTest = (name: string, passed: boolean, info?: string) => {
  const status = passed ? "🟢 [PASS]" : "🔴 [FAIL]";
  console.log(`${status} ${name}${info ? ` - ${info}` : ""}`);
};

async function runTests() {
  console.log("⚡ Starting Authentication Module Logical Verification Tests...\n");
  let allPassed = true;

  try {
    // -------------------------------------------------------------
    // Test 1: Zod Input Validation
    // -------------------------------------------------------------
    console.log("📋 Test Category 1: Input Validation (Zod Schemas)");
    
    // Login Schema Verification
    const validLogin = LoginSchema.safeParse({ email: "student@university.edu", password: "securepassword123" });
    const invalidLogin = LoginSchema.safeParse({ email: "invalid-email", password: "" });
    logTest("Login Schema - Valid Credentials", validLogin.success);
    logTest("Login Schema - Invalid Credentials Catch", !invalidLogin.success, !invalidLogin.success ? invalidLogin.error.issues[0]?.message : undefined);
    
    if (!validLogin.success || invalidLogin.success) allPassed = false;

    // Register Schema Verification
    const validRegister = RegisterSchema.safeParse({
      name: "John Doe",
      email: "john.doe@university.edu",
      password: "strongpassword1",
      confirmPassword: "strongpassword1"
    });
    
    const mismatchedPasswordsRegister = RegisterSchema.safeParse({
      name: "John Doe",
      email: "john.doe@university.edu",
      password: "strongpassword1",
      confirmPassword: "differentpassword"
    });

    const shortNameRegister = RegisterSchema.safeParse({
      name: "Jo",
      email: "john.doe@university.edu",
      password: "strongpassword1",
      confirmPassword: "strongpassword1"
    });

    logTest("Register Schema - Valid Registration Payload", validRegister.success);
    logTest("Register Schema - Password Mismatch Catch", !mismatchedPasswordsRegister.success, !mismatchedPasswordsRegister.success ? mismatchedPasswordsRegister.error.issues[0]?.message : undefined);
    logTest("Register Schema - Short Name Catch (min 3)", !shortNameRegister.success, !shortNameRegister.success ? shortNameRegister.error.issues[0]?.message : undefined);
    
    if (!validRegister.success || mismatchedPasswordsRegister.success || shortNameRegister.success) allPassed = false;

    console.log("");

    // -------------------------------------------------------------
    // Test 2: Password Security (Bcrypt Hashing)
    // -------------------------------------------------------------
    console.log("🔒 Test Category 2: Password Security (Bcrypt)");
    const password = "mySecretPassword123";
    const saltRounds = 12;
    
    const startTime = Date.now();
    const hash = await bcrypt.hash(password, saltRounds);
    const endTime = Date.now();
    const hashDuration = endTime - startTime;
    
    logTest("Password Hashing - Hash Generation Successful", !!hash && hash.startsWith("$2b$"));
    logTest("Password Hashing - 12 Salt Rounds Duration Check", hashDuration > 100, `Took ${hashDuration}ms (expected > 100ms for round 12 workload)`);
    
    const isMatch = await bcrypt.compare(password, hash);
    const isMismatch = await bcrypt.compare("wrongpassword", hash);
    
    logTest("Password Hashing - Password Comparison Validation (Valid)", isMatch);
    logTest("Password Hashing - Password Comparison Validation (Invalid Catch)", !isMismatch);
    
    if (!hash || !isMatch || isMismatch) allPassed = false;

    console.log("");

    // -------------------------------------------------------------
    // Test 3: Auth.js Callbacks Mapping
    // -------------------------------------------------------------
    console.log("⚙️ Test Category 3: Auth.js Session & Token Mapping");
    
    // Simulate JWT Callback
    const mockUser = { id: "user-uuid-12345", name: "John Doe", email: "john@uni.edu", role: "STUDENT" };
    const jwtCallback = authConfig.callbacks?.jwt;
    if (typeof jwtCallback === "function") {
      const mockToken = await jwtCallback({ token: {}, user: mockUser as any, account: null as any, profile: undefined, trigger: "signIn" });
      const jwtCheck = !!mockToken && mockToken.id === mockUser.id && mockToken.role === mockUser.role;
      logTest("Auth.js Callbacks - JWT Callback Mapping (id + role)", jwtCheck);
      if (!jwtCheck) allPassed = false;

      // Simulate Session Callback
      const sessionCallback = authConfig.callbacks?.session;
      if (typeof sessionCallback === "function" && mockToken) {
        const mockSession = await sessionCallback({
          session: { user: { name: "John Doe", email: "john@uni.edu" }, expires: "" } as any,
          token: mockToken,
          user: null as any,
          newSession: undefined,
          trigger: undefined
        });
        const sessionCheck = mockSession.user?.id === mockUser.id && (mockSession.user as any).role === mockUser.role;
        logTest("Auth.js Callbacks - Session Callback Mapping (id + role)", sessionCheck);
        if (!sessionCheck) allPassed = false;
      } else {
        logTest("Auth.js Callbacks - Session Callback Exists", false);
        allPassed = false;
      }
    } else {
      logTest("Auth.js Callbacks - JWT Callback Exists", false);
      allPassed = false;
    }

    console.log("");

    // -------------------------------------------------------------
    // Final Test Summary
    // -------------------------------------------------------------
    if (allPassed) {
      console.log("🎉 SUCCESS: All logical unit tests for the Authentication Module passed successfully!");
      process.exit(0);
    } else {
      console.error("❌ FAILURE: One or more authentication module unit tests failed.");
      process.exit(1);
    }
  } catch (err: any) {
    console.error("❌ Error running verification tests:", err);
    process.exit(1);
  }
}

runTests();
