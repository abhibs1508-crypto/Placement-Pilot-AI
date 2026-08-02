# PlacementPilot AI — Authentication Architecture Guide

This document details the authentication design, flows, configurations, and verification results for Sprint 3 of **PlacementPilot AI**.

---

## 1. Authentication Architecture

The authentication module is built using **Auth.js (NextAuth v5)**, which is native to Next.js App Router server actions and edge layouts. It is configured to run securely under Next.js 16.

```
+------------------+         Zod Schema        +--------------------+
|  Client (Forms)  | ------------------------> |   Server Actions   |
| (Login/Register) |                           |  (register/login)  |
+------------------+                           +--------------------+
         ^                                               |
         |                                       Prisma  |
         |                                               v
         |    Session JSON (JWT)               +--------------------+
         +------------------------------------ |    MySQL DB        |
                                               +--------------------+
```

### Core Architecture Components
1. **Zod Validation (Dual Layer)**: Validates input schemas both client-side (to prevent unnecessary network requests and show instant feedback) and server-side (to guarantee database sanity and prevent malicious payloads).
2. **Bcrypt Hashing**: Hashes passwords during registration using 12 salt rounds. Plaintext passwords are never stored in the database.
3. **Session Management (JWT)**: Uses JSON Web Tokens (JWT) stored in a secure cookie to manage sessions. Credentials provider requires the JWT strategy since Auth.js doesn't write credentials tokens to the database.
4. **Route Guards (Next.js 16 Proxy)**: Intercepts all requests matching `/dashboard/:path*`. If a session is missing, it automatically redirects the user to `/login`.

---

## 2. Authentication Folder Structure

The authentication module involves the following files:

```
placement-pilot-ai/
├── scripts/
│   └── test-auth-module.ts       # Logical unit testing runner script
├── src/
│   ├── app/
│   │   ├── (auth)/
│   │   │   ├── login/
│   │   │   │   └── page.tsx      # Suspense-isolated interactive login view
│   │   │   └── register/
│   │   │       └── page.tsx      # Interactive sign-up view with validations
│   │   ├── api/
│   │   │   └── auth/
│   │   │       └── [...nextauth]/
│   │   │           └── route.ts  # Exposes GET and POST routing endpoints
│   │   └── dashboard/
│   │       └── layout.tsx        # Dashboard shell with integrated Sign Out Server Action
│   ├── lib/
│   │   ├── actions/
│   │   │   └── auth.ts           # registerUser, loginUser, and logoutUser Server Actions
│   │   ├── validations/
│   │   │   └── auth.ts           # Zod LoginSchema and RegisterSchema specifications
│   │   └── auth.ts               # Backward compatibility config exports mapping
│   ├── types/
│   │   └── next-auth.d.ts        # NextAuth typescript interface overrides (User, Session, JWT)
│   ├── auth.ts                   # Core Auth.js configuration object (CredentialsProvider, Callbacks)
│   └── proxy.ts                  # Next.js 16 Route Guard proxy file (renamed from middleware.ts)
```

---

## 3. Auth Configuration (`src/auth.ts`)

Auth.js configures the `Credentials` provider and token callbacks in [src/auth.ts](file:///c:/Users/abhib/OneDrive/Desktop/Placement-Pilot%20AI/src/auth.ts):

- **Authorize Resolver**: Validates input, queries the user via email using the Prisma singleton, and compares the password hash using `bcrypt.compare`.
- **Callbacks**:
  - `jwt`: Encodes user ID and user role inside the token during sign-in.
  - `session`: Maps the token parameters to `session.user.id` and `session.user.role` so they are accessible to client and server components.

---

## 4. User Registration Flow

1. **Client Submission**: User submits the form at `/register`.
2. **Client Validation**: Zod schema checks fields (Full Name length $\ge 3$, email format, password length $\ge 8$, and passwords match). If validation fails, errors are shown inline.
3. **Server Action invocation**: Form payload is sent to `registerUser`.
4. **Server Validation**: Safe-parse validation runs.
5. **Database Checks**: Queries the `User` table for the normalized email address. If found, returns `"Email is already registered"`.
6. **Hashing**: Hashes the password using `bcrypt.hash(password, 12)`.
7. **Write**: Inserts the new user record with `Role.STUDENT`.
8. **Redirect**: Returns success state, and the client redirects the user to `/login`.

---

## 5. User Login & Session Creation Flow

1. **Client Submission**: User submits the form at `/login`.
2. **Client Validation**: Zod schema checks inputs.
3. **Server Action invocation**: Calls `loginUser` Server Action.
4. **Auth.js Handshake**: Calls NextAuth `signIn("credentials", { email, password, redirectTo: "/dashboard" })`.
5. **Authorize Hook**: Checks credentials in database and compares password hash.
6. **Token Generation**: Generates a secure, signed JWT session cookie.
7. **Navigation Redirect**: NextAuth throws a redirect signal caught by Next.js, forwarding the browser to `/dashboard`.

---

## 6. Route Guards (Proxy Setup)

In Next.js 16, the middleware file has been renamed to [src/proxy.ts](file:///c:/Users/abhib/OneDrive/Desktop/Placement-Pilot%20AI/src/proxy.ts):

- Matches all paths starting with `/dashboard/` (e.g. `/dashboard/resume`, `/dashboard/roadmap`, etc.).
- Evaluates `req.auth`. If no session token is found, it redirects the request to `/login`, appending the original path as a `callbackUrl` query parameter (e.g. `/login?callbackUrl=/dashboard/interview`).

---

## 7. Security Explanation

- **Password Hashing Speed**: Uses `bcrypt` with 12 salt rounds. This workload requires roughly 400ms per attempt on standard servers, which creates a strong barrier against brute-force database leaks without impacting user experience during login.
- **Role Scoping**: User roles are encoded in the JWT token and session payload. This prevents client spoofing because the JWT is signed on the server with `AUTH_SECRET`.
- **Next.js 16 Proxy Isolation**: The proxy intercepts requests before rendering pages, preventing server-rendered components from executing unnecessary database queries if the client is not authenticated.

---

## 8. Verification & Test Results

We ran automated logical unit testing and compilation checks to guarantee safety:

1. **Validation Tests (`npx tsx scripts/test-auth-module.ts`)**:
   ```
   ⚡ Starting Authentication Module Logical Verification Tests...

   📋 Test Category 1: Input Validation (Zod Schemas)
   🟢 [PASS] Login Schema - Valid Credentials
   🟢 [PASS] Login Schema - Invalid Credentials Catch - Please enter a valid email address
   🟢 [PASS] Register Schema - Valid Registration Payload
   🟢 [PASS] Register Schema - Password Mismatch Catch - Passwords do not match
   🟢 [PASS] Register Schema - Short Name Catch (min 3) - Name must be at least 3 characters long

   🔒 Test Category 2: Password Security (Bcrypt)
   🟢 [PASS] Password Hashing - Hash Generation Successful
   🟢 [PASS] Password Hashing - 12 Salt Rounds Duration Check - Took 430ms (expected > 100ms for round 12 workload)
   🟢 [PASS] Password Hashing - Password Comparison Validation (Valid)
   🟢 [PASS] Password Hashing - Password Comparison Validation (Invalid Catch)

   ⚙️ Test Category 3: Auth.js Session & Token Mapping
   🟢 [PASS] Auth.js Callbacks - JWT Callback Mapping (id + role)
   🟢 [PASS] Auth.js Callbacks - Session Callback Mapping (id + role)

   🎉 SUCCESS: All logical unit tests for the Authentication Module passed successfully!
   ```

2. **TypeScript Compilation Check**:
   - `npx tsc --noEmit` succeeded with **0 errors**.

3. **Next.js 16 Production Build Check**:
   - `npm run build` compiled the entire tree cleanly with no warnings:
     ```
     Route (app)
     ┌ ○ /
     ├ ○ /_not-found
     ├ ƒ /api/auth/[...nextauth]
     ├ ƒ /api/create-user
     ├ ƒ /api/test-db
     ├ ○ /dashboard
     ├ ○ /dashboard/interview
     ├ ○ /dashboard/jobs
     ├ ○ /dashboard/resume
     ├ ○ /dashboard/roadmap
     ├ ○ /dashboard/tracking
     ├ ○ /login
     └ ○ /register
     ```
