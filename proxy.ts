import { NextRequest, NextResponse } from "next/server";
import { CMS_COOKIE_NAME } from "@/lib/auth";
import { CMS_LOGIN_PATH, CMS_PATH } from "@/lib/cms-routes";

const isDev = process.env.NODE_ENV === "development";

function getSupabaseHost(): string | null {
  try {
    return new URL(process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").host || null;
  } catch {
    return null;
  }
}

function buildContentSecurityPolicy(nonce?: string): string {
  const supabaseHost = getSupabaseHost();
  const scriptSrc = nonce
    ? `'self' 'nonce-${nonce}' 'strict-dynamic'${isDev ? " 'unsafe-eval'" : ""}`
    : `'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`;

  const connectSources = [
    "'self'",
    supabaseHost ? `https://${supabaseHost}` : "",
    "https://va.vercel-scripts.com",
    "https://vitals.vercel-insights.com",
  ]
    .filter(Boolean)
    .join(" ");

  const imageSources = [
    "'self'",
    "data:",
    "blob:",
    "https://res.cloudinary.com",
    supabaseHost ? `https://${supabaseHost}` : "",
  ]
    .filter(Boolean)
    .join(" ");

  return [
    "default-src 'self'",
    `script-src ${scriptSrc}`,
    "style-src 'self' 'unsafe-inline'",
    `img-src ${imageSources}`,
    "font-src 'self' data:",
    `connect-src ${connectSources}${isDev ? " ws: http: https:" : ""}`,
    "frame-ancestors 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "object-src 'none'",
    "upgrade-insecure-requests",
  ].join("; ");
}

function isPublicContentPage(pathname: string): boolean {
  return (
    pathname === "/" ||
    pathname.startsWith("/blog") ||
    pathname.startsWith("/projects")
  );
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const hasSession = Boolean(request.cookies.get(CMS_COOKIE_NAME)?.value);

  const isLoginPage = pathname === CMS_LOGIN_PATH;
  const isCmsArea =
    pathname === CMS_PATH || pathname.startsWith(`${CMS_PATH}/`);

  if (isCmsArea && !isLoginPage && !hasSession) {
    return NextResponse.redirect(new URL(CMS_LOGIN_PATH, request.url));
  }

  if (isLoginPage && hasSession) {
    return NextResponse.redirect(new URL(CMS_PATH, request.url));
  }

  const nonce = isPublicContentPage(pathname)
    ? btoa(crypto.randomUUID())
    : undefined;
  const contentSecurityPolicy = buildContentSecurityPolicy(nonce);

  const requestHeaders = new Headers(request.headers);

  if (nonce) {
    requestHeaders.set("x-nonce", nonce);
    requestHeaders.set("Content-Security-Policy", contentSecurityPolicy);
  }

  const response = NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  });

  response.headers.set("Content-Security-Policy", contentSecurityPolicy);

  return response;
}

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|assets|_vercel|favicon.ico|theme.js|opengraph-image|sitemap.xml|robots.txt|rss.xml|\\.well-known).*)",
  ],
};
