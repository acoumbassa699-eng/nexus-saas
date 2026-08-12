import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { env, isSupabaseConfigured } from "@/lib/env";

// Paths that require authentication.
const protectedPaths = ["/app", "/admin"];
// Paths reserved for authenticated users only (redirect to dashboard if logged in).
const authPaths = ["/login", "/signup", "/forgot-password", "/verify-email"];

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Allow static assets and API routes to pass through.
  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/api") ||
    pathname.includes(".")
  ) {
    return NextResponse.next();
  }

  // ---- Supabase mode: refresh session + route protection ----
  if (isSupabaseConfigured()) {
    let response = NextResponse.next({ request });

    const supabase = createServerClient(
      env.supabaseUrl,
      env.supabaseAnonKey,
      {
        cookies: {
          getAll() {
            return request.cookies.getAll();
          },
          setAll(cookiesToSet) {
            cookiesToSet.forEach(({ name, value, options }) => {
              request.cookies.set(name, value);
              response.cookies.set(name, value, options);
            });
          },
        },
      }
    );

    // Refresh the session — this is the core of Supabase SSR auth.
    await supabase.auth.getUser();

    const hasSession = request.cookies.getAll().some((c) =>
      c.name.startsWith("sb-") && c.name.includes("auth-token")
    );

    if (protectedPaths.some((p) => pathname.startsWith(p))) {
      if (!hasSession) {
        const loginUrl = new URL("/login", request.url);
        loginUrl.searchParams.set("callbackUrl", pathname);
        return NextResponse.redirect(loginUrl);
      }
    }

    if (authPaths.includes(pathname) && hasSession) {
      return NextResponse.redirect(new URL("/app/dashboard", request.url));
    }

    return response;
  }

  // ---- Mock mode: simple cookie-based guard (demo only) ----
  const token = request.cookies.get("nexus-session")?.value;

  if (protectedPaths.some((p) => pathname.startsWith(p))) {
    if (!token) {
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("callbackUrl", pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  if (authPaths.includes(pathname) && token) {
    return NextResponse.redirect(new URL("/app/dashboard", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
