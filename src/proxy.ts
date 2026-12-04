import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { verifySessionToken } from "@/lib/auth/jwt";

const SESSION_COOKIE = "lc_session";

// Optimistic guard: signature check only. The DB re-check lives in
// src/lib/auth/session.ts and runs on every protected render. Unknown
// signatures are sent to the login form; a token that is merely revoked is
// handled by that DB re-check (a redirect from /login back to /dashboard here
// would loop, since the signature still looks valid).
export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const claims = await verifySessionToken(request.cookies.get(SESSION_COOKIE)?.value);

  if (pathname.startsWith("/dashboard") && !claims) {
    const target = new URL("/login", request.url);
    target.searchParams.set("next", `${pathname}${search}`);
    return NextResponse.redirect(target);
  }

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-pathname", `${pathname}${search}`);
  return NextResponse.next({ request: { headers: requestHeaders } });
}

export const config = {
  matcher: ["/dashboard/:path*"],
};
