import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // 1. Get the session (Check your specific auth library's cookie name)
  const session = await auth.api.getSession({
    headers: await headers()
  }).catch(() => null);


  // 2. Define Route Guards
  const isAdminRoute = pathname.startsWith("/admin");
  const isDashboardRoute = pathname.startsWith("/dashboard");
  const isAuthRoute = pathname.startsWith("/login") || pathname.startsWith("/admin/login");

  // 3. Logic for Protected Routes (Admin & Client)
  if (isAdminRoute || isDashboardRoute) {
    if (!session) {
      const loginPath = isAdminRoute ? "/admin/login" : "/login";
      return NextResponse.redirect(new URL(loginPath, request.url));
    }

    // Role-based protection (requires checking the actual session data)
    // Note: To check roles in middleware without a DB hit, use JWT-based sessions
    // or a "user-role" cookie set during login.
    const userRole = session.user.role || "user";

    if (isAdminRoute && userRole !== "admin" && userRole !== "super_admin") {
      return NextResponse.redirect(new URL("/dashboard", request.url));
    }
  }

  // 4. Redirect logged-in users away from Login pages
  if (isAuthRoute && session) {
    const destination = pathname.includes("admin") ? "/admin/dashboard" : "/dashboard";
    return NextResponse.redirect(new URL(destination, request.url));
  }

  return NextResponse.next();
}

// 5. Matcher config to limit where middleware runs
export const config = {
  matcher: ["/dashboard/:path*", "/admin/:path*", "/login", "/admin/login"],
};
