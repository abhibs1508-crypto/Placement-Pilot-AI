import { auth } from "@/auth";

/**
 * Middleware wrapper using NextAuth v5.
 * req.auth contains the JWT session details if validated.
 */
export default auth((req) => {
  const { nextUrl } = req;
  const isLoggedIn = !!req.auth;

  // Protect all dashboard paths
  const isDashboardRoute = nextUrl.pathname.startsWith("/dashboard");

  if (isDashboardRoute && !isLoggedIn) {
    // Redirect unauthenticated user to login page
    const loginUrl = new URL("/login", nextUrl);
    // Optional: add callbackUrl for redirection after login
    loginUrl.searchParams.set("callbackUrl", nextUrl.pathname);
    return Response.redirect(loginUrl);
  }
});

// Configure protected route matchers
export const config = {
  matcher: [
    "/dashboard/:path*",
  ],
};
