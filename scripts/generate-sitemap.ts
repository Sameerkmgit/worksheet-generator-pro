/**
 * Fetch the public route sitemap and remove worksheet pages that fail the
 * shared content-quality rule. The generated file contains canonical URLs only.
 */
import { getWorksheetQuality } from "../src/lib/worksheetQuality";

const EDGE_FUNCTION_URL = "https://sitalsldfenvtdjdgafg.supabase.co/functions/v1/sitemap";
const REST_URL = "https://sitalsldfenvtdjdgafg.supabase.co/rest/v1";
const ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNpdGFsc2xkZmVudnRkamRnYWZnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjU1MjkxMTEsImV4cCI6MjA4MTEwNTExMX0.Wy-zLYtjOVXHEL1dDn1v6FavZV2xrT4P4iEaK-ZX6sY";

interface WorksheetRow {
  id: string;
  slug: string | null;
  title: string;
  grade: string;
  subject: string;
  sub_category: string | null;
  subcategory_id: string | null;
  questions: unknown;
}

async function restGet<T>(query: string): Promise<T[]> {
  const response = await fetch(`${REST_URL}/${query}`, {
    headers: { apikey: ANON_KEY, Authorization: `Bearer ${ANON_KEY}` },
  });
  if (!response.ok) throw new Error(`Content query returned ${response.status}`);
  return response.json() as Promise<T[]>;
}

async function generateSitemap() {
  const [response, worksheets, subcategories] = await Promise.all([
    fetch(EDGE_FUNCTION_URL, { headers: { Accept: "application/xml" } }),
    restGet<WorksheetRow>("worksheets?is_archived=eq.false&select=id,slug,title,grade,subject,sub_category,subcategory_id,questions&order=id.asc"),
    restGet<{ id: string; title: string }>("worksheet_subcategories?is_archived=eq.false&select=id,title"),
  ]);
  if (!response.ok) throw new Error(`Sitemap function returned ${response.status}`);

  const originalXml = await response.text();
  if (!originalXml.includes("<?xml") || !originalXml.includes("<urlset")) {
    throw new Error("Invalid sitemap XML received");
  }

  const topicById = new Map(subcategories.map((topic) => [topic.id, topic.title]));
  const weakUrls = new Set<string>();
  for (const worksheet of worksheets) {
    if (!worksheet.slug) continue;
    const quality = getWorksheetQuality({
      ...worksheet,
      topic: (worksheet.subcategory_id && topicById.get(worksheet.subcategory_id)) || worksheet.sub_category,
    });
    if (!quality.indexable) weakUrls.add(`https://www.wizkidshub.com/worksheet/${worksheet.slug}`);
  }

  const xml = originalXml.replace(/  <url>[\s\S]*?<\/url>\n/g, (entry) => {
    const match = entry.match(/<loc>([^<]+)<\/loc>/);
    return match && weakUrls.has(match[1]) ? "" : entry;
  });

  const fs = await import("fs");
  const path = await import("path");
  const sitemapPath = path.resolve(process.cwd(), "public", "sitemap.xml");
  fs.writeFileSync(sitemapPath, xml, "utf-8");

  const before = (originalXml.match(/<url>/g) || []).length;
  const after = (xml.match(/<url>/g) || []).length;
  console.log(`Sitemap written with ${after} URLs; removed ${before - after} weak worksheet pages.`);
}

generateSitemap().catch((error) => {
  console.error("Failed to generate sitemap:", error);
  process.exit(1);
});
