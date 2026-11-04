import { getSeoUrlEntries } from "@/utils/seoUrlEntries";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const entries = await getSeoUrlEntries();
  const body = entries.map(({ url }) => url).join("\n") + "\n";

  return new Response(body, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-store, max-age=0",
    },
  });
}
