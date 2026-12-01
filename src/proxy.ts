import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { verifySessionToken } from "@/lib/auth/jwt";

const SESSION_COOKIE = "lc_session";

// Optimistic guard: signature check only. The DB re-check lives in
// src/lib/auth/session.ts and runs on every protected render.
export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const claims = await verifySessionToken(request.cookies.get(SESSION_COOKIE)?.value);

  if (pathname.startsWith("/dashboard") && !claims) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  if (pathname === "/login" && claims) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/login"],
};
