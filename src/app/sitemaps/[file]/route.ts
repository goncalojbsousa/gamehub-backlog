import { SITEMAP_FILES, XML_HEADERS, urlsetXml, type SitemapFile } from '@/src/lib/seo/sitemap';
import { sitemapEntries } from '@/src/lib/seo/sitemap-data';

/** Rebuilt at most once a day; games an admin hides leave at the next build of it. */
export const revalidate = 86400;
export const dynamicParams = false;
export function generateStaticParams(): Array<{ file: string }> {
    return SITEMAP_FILES.map((file) => ({ file: `${file}.xml` }));
}

/** GET /sitemaps/<pages|categories|games>.xml — one part of the sitemap. */
export async function GET(_request: Request, { params }: { params: Promise<{ file: string }> }): Promise<Response> {
    const name = (await params).file.replace(/\.xml$/, '');
    if (!(SITEMAP_FILES as readonly string[]).includes(name)) return new Response('Not found', { status: 404 });
    return new Response(urlsetXml(await sitemapEntries(name as SitemapFile)), { headers: XML_HEADERS });
}
