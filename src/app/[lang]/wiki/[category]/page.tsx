import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from '@/src/components/locale-link';
import { FOCUS } from '@/src/components/news/news-bits';
import { CategoryList, COLUMNS, RandomButton, WikiCard, WikiFrame, iconOf } from '@/src/components/wiki/wiki-bits';
import { localePath } from '@/src/lib/i18n/locale-path';
import { serverT } from '@/src/lib/i18n/server-t';
import { breadcrumbJsonLd, itemListJsonLd } from '@/src/lib/seo/jsonld';
import { langParam } from '@/src/lib/seo/meta';
import { WIKI_COPY } from '@/src/lib/wiki/copy';
import { WIKI_CATEGORIES, isWikiCategory, wikiIn, wikiLang, wikiPath, wikiText } from '@/src/lib/wiki/pages';
import { wikiListMetadata } from '@/src/lib/wiki/seo';

/** Everything is known at build time (src/lib/wiki/pages.ts); any other category is a 404. */
export const dynamic = 'force-static';
export const dynamicParams = false;
export const generateStaticParams = () => WIKI_CATEGORIES.map((category) => ({ category }));

interface PageProps {
    params: Promise<{ category: string; lang?: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
    const p = await params;
    return isWikiCategory(p.category) ? wikiListMetadata(langParam(p), p.category) : { title: 'Game9K', robots: { index: false } };
}

export default async function WikiCategoryPage({ params }: PageProps) {
    const p = await params;
    const { category } = p;
    if (!isWikiCategory(category)) notFound();
    const locale = langParam(p);
    const lang = wikiLang(locale);
    const copy = WIKI_COPY[lang];
    const { section: name, line } = copy.categories[category];
    // In the alphabet of the page's language, as in any reference book.
    const pages = wikiIn(category).sort((a, b) => wikiText(a, locale).text.title.localeCompare(wikiText(b, locale).text.title, lang));
    return (
        <WikiFrame
            jsonLd={[
                breadcrumbJsonLd([{ name: serverT(locale)('nav.home'), path: localePath('/', locale) }, { name: copy.name, path: localePath('/wiki', locale) }, { name }]),
                itemListJsonLd(name, pages.map((x) => localePath(wikiPath(x), wikiText(x, locale).lang))),
            ]}
        >
            <div lang={lang} dir="ltr">
                <Link href="/wiki" className={`inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-color_text_sec hover:text-color_text ${FOCUS}`}>
                    <span aria-hidden="true">←</span> {copy.name}
                </Link>
                <div className={COLUMNS}>
                    <div className="min-w-0">
                        <h1 className="flex items-center gap-3 text-2xl font-bold text-color_text sm:text-3xl">
                            <span aria-hidden="true">{iconOf(category)}</span> {name}
                        </h1>
                        <p className="mt-1 text-color_text_sec">{line}</p>
                        {pages.length ? (
                            <ul className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                                {pages.map((x) => (
                                    <li key={x.slug} className="min-w-0">
                                        <WikiCard page={x} locale={locale} />
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <p className="mt-4 text-color_text">{copy.empty}</p>
                        )}
                    </div>
                    <aside className="mt-6 grid min-w-0 gap-4 lg:mt-0">
                        <CategoryList locale={locale} current={category} />
                        <RandomButton locale={locale} />
                    </aside>
                </div>
            </div>
        </WikiFrame>
    );
}
