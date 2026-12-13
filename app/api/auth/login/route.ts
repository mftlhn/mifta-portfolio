import { NextRequest, NextResponse } from "next/server";
import { CMS_COOKIE_NAME, generateSessionToken, validateCmsCredentials } from "@/lib/auth";
import {
  clearLoginFailures,
  getClientIp,
  getThrottleStatus,
  MAX_LOGIN_FAILURES,
  recordLoginFailure,
} from "@/lib/login-throttle";

export async function POST(request: NextRequest) {
  try {
    const ip = getClientIp(request);
    const throttle = await getThrottleStatus(ip);

    if (throttle.blocked) {
      return NextResponse.json(
        {
          message: `Too many failed attempts. IP blocked. Try again in ${throttle.retryAfterSeconds} seconds.`,
        },
        {
          status: 429,
          headers: { "Retry-After": String(throttle.retryAfterSeconds) },
        }
      );
    }

    const body = (await request.json()) as { username?: string; password?: string };
    const username = body.username?.trim();
    const password = body.password;

    if (!username || !password) {
      return NextResponse.json(
        { message: "Username and password are required." },
        { status: 400 }
      );
    }

    if (!validateCmsCredentials(username, password)) {
      const result = await recordLoginFailure(ip);
      const remaining = Math.max(0, MAX_LOGIN_FAILURES - result.failCount);

      if (result.blocked) {
        return NextResponse.json(
          {
            message: `Too many failed attempts. IP blocked for ${result.retryAfterSeconds} seconds.`,
          },
          {
            status: 429,
            headers: { "Retry-After": String(result.retryAfterSeconds) },
          }
        );
      }

      return NextResponse.json(
        {
          message: `Invalid username or password. ${remaining} attempt(s) left.`,
        },
        { status: 401 }
      );
    }

    await clearLoginFailures(ip);

    const response = NextResponse.json({ message: "Login successful." }, { status: 200 });
    response.cookies.set(CMS_COOKIE_NAME, generateSessionToken(), {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 24 * 60 * 60,
    });

    return response;
  } catch {
    return NextResponse.json({ message: "Invalid request." }, { status: 400 });
  }
}
