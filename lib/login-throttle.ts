import { supabase } from "@/lib/supabase";

export const MAX_LOGIN_FAILURES = 3;
export const BLOCK_DURATION_MS = 30 * 60 * 1000; // 30 minutes

type ThrottleRow = {
  ip: string;
  fail_count: number;
  blocked_until: string | null;
};

type MemoryEntry = {
  failCount: number;
  blockedUntil: number | null;
};

const memoryStore = new Map<string, MemoryEntry>();

export function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0]?.trim() || "unknown";
  }

  return request.headers.get("x-real-ip")?.trim() || "unknown";
}

function memoryStatus(ip: string) {
  const entry = memoryStore.get(ip);
  if (!entry) {
    return { blocked: false, failCount: 0, retryAfterSeconds: 0 };
  }

  if (entry.blockedUntil && entry.blockedUntil > Date.now()) {
    return {
      blocked: true,
      failCount: entry.failCount,
      retryAfterSeconds: Math.ceil((entry.blockedUntil - Date.now()) / 1000),
    };
  }

  if (entry.blockedUntil && entry.blockedUntil <= Date.now()) {
    memoryStore.set(ip, { failCount: 0, blockedUntil: null });
    return { blocked: false, failCount: 0, retryAfterSeconds: 0 };
  }

  return {
    blocked: false,
    failCount: entry.failCount,
    retryAfterSeconds: 0,
  };
}

export async function getThrottleStatus(ip: string): Promise<{
  blocked: boolean;
  failCount: number;
  retryAfterSeconds: number;
}> {
  try {
    const { data, error } = await supabase
      .from("cms_login_throttle")
      .select("ip, fail_count, blocked_until")
      .eq("ip", ip)
      .maybeSingle();

    if (error) {
      return memoryStatus(ip);
    }

    const row = data as ThrottleRow | null;
    if (!row) {
      return { blocked: false, failCount: 0, retryAfterSeconds: 0 };
    }

    if (row.blocked_until) {
      const blockedUntil = new Date(row.blocked_until).getTime();
      const now = Date.now();
      if (blockedUntil > now) {
        return {
          blocked: true,
          failCount: row.fail_count,
          retryAfterSeconds: Math.ceil((blockedUntil - now) / 1000),
        };
      }
    }

    return {
      blocked: false,
      failCount: row.fail_count,
      retryAfterSeconds: 0,
    };
  } catch {
    return memoryStatus(ip);
  }
}

export async function recordLoginFailure(ip: string): Promise<{
  blocked: boolean;
  failCount: number;
  retryAfterSeconds: number;
}> {
  const status = await getThrottleStatus(ip);
  const nextFailCount = status.failCount + 1;
  const shouldBlock = nextFailCount >= MAX_LOGIN_FAILURES;
  const blockedUntilMs = shouldBlock ? Date.now() + BLOCK_DURATION_MS : null;
  const blockedUntilIso = blockedUntilMs ? new Date(blockedUntilMs).toISOString() : null;

  memoryStore.set(ip, {
    failCount: nextFailCount,
    blockedUntil: blockedUntilMs,
  });

  try {
    await supabase.from("cms_login_throttle").upsert(
      {
        ip,
        fail_count: nextFailCount,
        blocked_until: blockedUntilIso,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "ip" }
    );
  } catch {
    // Memory fallback already applied
  }

  return {
    blocked: shouldBlock,
    failCount: nextFailCount,
    retryAfterSeconds: shouldBlock ? Math.ceil(BLOCK_DURATION_MS / 1000) : 0,
  };
}

export async function clearLoginFailures(ip: string): Promise<void> {
  memoryStore.delete(ip);

  try {
    await supabase.from("cms_login_throttle").delete().eq("ip", ip);
  } catch {
    // Memory already cleared
  }
}
