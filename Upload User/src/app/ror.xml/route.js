import { getSeoUrlEntries, getSeoSiteRoot } from "@/utils/seoUrlEntries";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function formatTitleFromUrl(url, siteRoot) {
  if (!url || url === siteRoot || url === `${siteRoot}/`) return "Weekend UX - Home";
  const path = url.replace(siteRoot, "").replace(/^\/|\/$/g, "");
  const segments = path.split("/");
  const lastSegment = segments[segments.length - 1] || "Page";
  return lastSegment
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

function escapeXml(unsafe = "") {
  return String(unsafe).replace(/[<>&'"]/g, (c) => {
    switch (c) {
      case "<": return "&lt;";
      case ">": return "&gt;";
      case "&": return "&amp;";
      case "'": return "&apos;";
      case '"': return "&quot;";
      default: return c;
    }
  });
}

export async function GET() {
  const siteRoot = getSeoSiteRoot();
  const entries = await getSeoUrlEntries();

  let xml = '<?xml version="1.0" encoding="UTF-8"?>\n';
  xml += '<rss xmlns:ror="http://rorweb.com/0.1/" version="2.0">\n';
  xml += '  <channel>\n';
  xml += `    <title>ROR Sitemap for ${escapeXml(siteRoot)}</title>\n`;
  xml += `    <link>${escapeXml(siteRoot)}</link>\n`;
  xml += '    <description>ROR format sitemap for Weekend UX</description>\n';

  entries.forEach(({ url }, index) => {
    const title = formatTitleFromUrl(url, siteRoot);
    xml += '    <item>\n';
    xml += `      <link>${escapeXml(url)}</link>\n`;
    xml += `      <title>${escapeXml(title)}</title>\n`;
    xml += `      <ror:sortOrder>${index}</ror:sortOrder>\n`;
    xml += '      <ror:resourceOf>sitemap</ror:resourceOf>\n';
    xml += '    </item>\n';
  });

  xml += '  </channel>\n</rss>';

  return new Response(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "no-store, max-age=0",
    },
  });
}
