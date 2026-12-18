import { cache } from "react";
import { unstable_cache } from "next/cache";
import { supabase } from "@/lib/supabase";
import {
  defaultPortfolioContent,
  hydratePortfolioContent,
  PortfolioContent,
} from "@/lib/portfolio-data";

/**
 * Server-only loader. Deduplicated per request via React cache.
 * Route segments that call this must set `revalidate` so the page is
 * prerendered and refreshed on an interval instead of on every request.
 */
const loadPortfolioContent = unstable_cache(
  async (): Promise<PortfolioContent> => {
    try {
      const { data, error } = await supabase
        .from("portfolio_content")
        .select("content")
        .eq("id", 1)
        .maybeSingle();

      if (error) throw error;

      return hydratePortfolioContent(
        (data?.content ?? {}) as Partial<PortfolioContent>
      );
    } catch (error) {
      console.error("getPortfolioContent failed:", error);
      return defaultPortfolioContent;
    }
  },
  ["portfolio-content"],
  { revalidate: 300, tags: ["portfolio"] }
);

export const getPortfolioContent = cache(loadPortfolioContent);
