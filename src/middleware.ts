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
  const { pathname } = request.nextUrl;
  const session = parseSessionEdge(request.cookies.get(SESSION_COOKIE)?.value);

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

  if (pathname === "/login" && session) {
    return NextResponse.redirect(
      new URL(
        session.role === "SUPER_ADMIN" ? "/admin" : "/commercial",
        request.url
      )
    );
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/commercial/:path*", "/login"],
};

