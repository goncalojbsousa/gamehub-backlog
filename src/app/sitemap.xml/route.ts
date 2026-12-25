import { SITEMAP_FILES, XML_HEADERS, sitemapIndexXml } from '@/src/lib/seo/sitemap';
import { absoluteUrl } from '@/src/lib/site';

/** Built once, the list of files never changes at run time. */
export const dynamic = 'force-static';

/** GET /sitemap.xml — the sitemap index: one file per kind of page (sitemaps.org). */
export function GET(): Response {
    return new Response(sitemapIndexXml(SITEMAP_FILES.map((file) => absoluteUrl(`/sitemaps/${file}.xml`))), { headers: XML_HEADERS });
}
