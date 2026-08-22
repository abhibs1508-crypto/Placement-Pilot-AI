import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export default function proxy(request: NextRequest) {
  const session = request.cookies.get("pp_session");
  const { pathname } = request.nextUrl;

  // List of path prefixes that require authentication
  const protectedPaths = [
    "/dashboard",
    "/profile",
    "/resume-analyzer",
    "/job-match",
    "/interview-agent"
  ];

  const isProtected = protectedPaths.some((path) => pathname.startsWith(path));

  // Redirect to login if user is not authenticated and trying to access protected paths
  if (isProtected && !session) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(loginUrl);
  }

  // Redirect to dashboard if authenticated user tries to visit login or register
  if (session && (pathname === "/login" || pathname === "/register")) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/profile/:path*",
    "/resume-analyzer/:path*",
    "/job-match/:path*",
    "/interview-agent/:path*",
    "/login",
    "/register"
  ],
};
