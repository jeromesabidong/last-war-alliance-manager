import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { isDebugMode } from "@/lib/config";
import { SESSION_COOKIE, verifySessionToken } from "@/lib/session";

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isLogin = pathname === "/login";
  const authed =
    isDebugMode() || (await verifySessionToken(request.cookies.get(SESSION_COOKIE)?.value));

  if (!authed && !isLogin) return NextResponse.redirect(new URL("/login", request.url));
  if (authed && isLogin) return NextResponse.redirect(new URL("/", request.url));
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
