import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const SESSION_COOKIE = "presto_session";

function parseSessionEdge(
  token: string | undefined
): { userId: string; role: "SUPER_ADMIN" | "COMMERCIAL" } | null {
  if (!token) return null;
  try {
    const base64 = token.replace(/-/g, "+").replace(/_/g, "/");
    const json = atob(base64);
    const parsed = JSON.parse(json);
    if (
      parsed &&
      typeof parsed.userId === "string" &&
      (parsed.role === "SUPER_ADMIN" || parsed.role === "COMMERCIAL")
    ) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

export function middleware(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl;
  const session = parseSessionEdge(request.cookies.get(SESSION_COOKIE)?.value);

  // Clear stale/expired cookie cleanly on /login?expired=1
  if (pathname === "/login" && searchParams.get("expired") === "1") {
    const response = NextResponse.next();
    response.cookies.delete(SESSION_COOKIE);
    return response;
  }

  if (pathname.startsWith("/admin")) {
    if (!session) {
      return NextResponse.redirect(new URL("/login", request.url));
    }
    if (session.role !== "SUPER_ADMIN") {
      return NextResponse.redirect(new URL("/commercial", request.url));
    }
  }

  if (pathname.startsWith("/commercial")) {
    if (!session) {
      return NextResponse.redirect(new URL("/login", request.url));
    }
    if (session.role !== "COMMERCIAL") {
      return NextResponse.redirect(new URL("/admin", request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/commercial/:path*", "/login"],
};
