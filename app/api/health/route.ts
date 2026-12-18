import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const auth = req.headers.get("authorization");

  if (!process.env.CRON_SECRET || auth !== `Bearer ${process.env.CRON_SECRET}`) {
    // Hide the endpoint from unauthenticated probes.
    return NextResponse.json({ message: "Not found" }, { status: 404 });
  }

  const { error, count } = await supabase
    .from("portfolio_content")
    .select("id", { count: "exact", head: true })
    .eq("id", 1);

  if (error) {
    return NextResponse.json(
      { ok: false, error: error.message },
      { status: 500 }
    );
  }

  return NextResponse.json({
    ok: true,
    count,
    at: new Date().toISOString(),
  });
}
