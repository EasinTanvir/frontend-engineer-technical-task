import { NextResponse } from "next/server";
import { SESSION_COOKIE_NAME } from "./lib/api/config";

export function proxy(request) {
  const hasSession = request.cookies.has(SESSION_COOKIE_NAME);
  const { pathname } = request.nextUrl;

  if (pathname.startsWith("/chat") && !hasSession) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  if (pathname === "/login" && hasSession) {
    return NextResponse.redirect(new URL("/chat", request.url));
  }

  return NextResponse.next();
}

export const config = { matcher: ["/chat/:path*", "/login"] };
