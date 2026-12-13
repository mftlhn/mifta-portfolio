import { supabase } from "@/lib/supabase";

export const CONTACT_WINDOW_MS = 10 * 60 * 1000; // 10 minutes
export const CONTACT_MAX_REQUESTS = 3;

type RateLimitRow = {
  window_start: string;
  request_count: number;
};

export async function checkContactRateLimit(ip: string): Promise<{
  allowed: boolean;
  retryAfterSeconds: number;
}> {
  const now = Date.now();

  try {
    const { data, error } = await supabase
      .from("contact_rate_limit")
      .select("window_start, request_count")
      .eq("ip", ip)
      .maybeSingle();

    if (error) throw error;

    const row = data as RateLimitRow | null;

    if (!row) {
      const { error: insertError } = await supabase
        .from("contact_rate_limit")
        .insert({
          ip,
          window_start: new Date(now).toISOString(),
          request_count: 1,
        });

      if (insertError) throw insertError;
      return { allowed: true, retryAfterSeconds: 0 };
    }

    const windowStart = new Date(row.window_start).getTime();

    if (now - windowStart >= CONTACT_WINDOW_MS) {
      await supabase
        .from("contact_rate_limit")
        .update({
          window_start: new Date(now).toISOString(),
          request_count: 1,
        })
        .eq("ip", ip);

      return { allowed: true, retryAfterSeconds: 0 };
    }

    if (row.request_count >= CONTACT_MAX_REQUESTS) {
      return {
        allowed: false,
        retryAfterSeconds: Math.max(
          1,
          Math.ceil((windowStart + CONTACT_WINDOW_MS - now) / 1000)
        ),
      };
    }

    await supabase
      .from("contact_rate_limit")
      .update({ request_count: row.request_count + 1 })
      .eq("ip", ip);

    return { allowed: true, retryAfterSeconds: 0 };
  } catch (error) {
    // Fail open: a missing table must not take the contact form offline.
    console.error("[contact-throttle] check failed:", error);
    return { allowed: true, retryAfterSeconds: 0 };
  }
}
