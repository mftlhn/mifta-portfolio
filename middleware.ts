import { NextRequest, NextResponse } from "next/server";
import { CMS_COOKIE_NAME } from "@/lib/auth";
import { CMS_LOGIN_PATH, CMS_PATH } from "@/lib/cms-routes";

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const hasSession = Boolean(request.cookies.get(CMS_COOKIE_NAME)?.value);

  const isLoginPage = pathname === CMS_LOGIN_PATH;
  const isCmsArea =
    pathname === CMS_PATH || pathname.startsWith(`${CMS_PATH}/`);

  if (!isCmsArea) {
    return NextResponse.next();
  }

  // Login page: allow guests; send logged-in users to CMS
  if (isLoginPage) {
    if (hasSession) {
      return NextResponse.redirect(new URL(CMS_PATH, request.url));
    }
    return NextResponse.next();
  }

  // Any other CMS path: require session
  if (!hasSession) {
    return NextResponse.redirect(new URL(CMS_LOGIN_PATH, request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/mft-ctrl-7x9k", "/mft-ctrl-7x9k/:path*"],
};
