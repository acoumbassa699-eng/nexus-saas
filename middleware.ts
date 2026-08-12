import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Paths that require authentication.
const protectedPaths = ["/app", "/admin"];
// Paths reserved for authenticated users only (redirect to dashboard if logged in).
const authPaths = ["/login", "/signup", "/forgot-password", "/verify-email"];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get("nexus-session")?.value;

  // Allow static assets and API routes to pass through.
  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/api") ||
    pathname.includes(".")
  ) {
    return NextResponse.next();
  }

  // Protect app & admin routes — this is a mock layer.
  // In production, verify the JWT/session server-side here.
  if (protectedPaths.some((p) => pathname.startsWith(p))) {
    if (!token) {
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("callbackUrl", pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  // Redirect authenticated users away from auth pages.
  if (authPaths.includes(pathname) && token) {
    return NextResponse.redirect(new URL("/app/dashboard", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
