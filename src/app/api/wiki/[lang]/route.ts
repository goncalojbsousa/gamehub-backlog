import { NextResponse } from 'next/server';
import { WIKI, WIKI_LOCALES, wikiPath, wikiText } from '@/src/lib/wiki/pages';
import type { WikiSearchItem } from '@/src/lib/wiki/search';

/** GET /api/wiki/<vi|en>: the list behind the wiki's search box, a file built once per deploy. */
export const dynamic = 'force-static';
export const dynamicParams = false;
export const generateStaticParams = () => WIKI_LOCALES.map((lang) => ({ lang }));

export async function GET(_: Request, { params }: { params: Promise<{ lang: string }> }) {
    const lang = (await params).lang === 'vi' ? 'vi' : 'en';
    const items = WIKI.map((page): WikiSearchItem => {
        const { title, summary } = wikiText(page, lang).text;
        const also = lang === 'vi' ? page.text.en?.title : page.text.vi.title;
        return { href: wikiPath(page), title, summary, category: page.category, ...(also && also !== title ? { also } : {}) };
    });
    return NextResponse.json(items);
}
