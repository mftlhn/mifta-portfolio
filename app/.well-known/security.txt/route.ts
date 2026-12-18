import { getPortfolioContent } from "@/lib/portfolio-content";
import { SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export async function GET() {
  const content = await getPortfolioContent();
  const contact = content.contactEmail || "security@mftlhn.my.id";
  const expires = new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString();

  const body = [
    `Contact: mailto:${contact}`,
    `Expires: ${expires}`,
    "Preferred-Languages: id, en",
    `Canonical: ${SITE_URL}/.well-known/security.txt`,
    "",
  ].join("\n");

  return new Response(body, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=0, s-maxage=86400",
    },
  });
}
