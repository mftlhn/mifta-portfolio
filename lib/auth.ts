import type { NextRequest } from "next/server";

export const CMS_COOKIE_NAME = "cms_session";

export function validateCmsCredentials(username: string, password: string): boolean {
  const expectedUsername = process.env.CMS_USERNAME;
  const expectedPassword = process.env.CMS_PASSWORD;

  if (!expectedUsername || !expectedPassword) {
    console.error("CMS_USERNAME or CMS_PASSWORD is not set. Login disabled.");
    return false;
  }

  return username === expectedUsername && password === expectedPassword;
}

export function generateSessionToken(): string {
  return crypto.randomUUID();
}

export function isAuthenticated(request: NextRequest): boolean {
  const sessionCookie = request.cookies.get(CMS_COOKIE_NAME);
  return Boolean(sessionCookie?.value);
}
