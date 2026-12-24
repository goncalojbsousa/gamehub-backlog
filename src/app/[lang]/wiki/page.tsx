import Link from '@/src/components/locale-link';
import { CARD, FOCUS } from '@/src/components/news/news-bits';
import { COLUMNS, PLAIN_BUTTON, RandomButton, WikiCard, WikiFrame } from '@/src/components/wiki/wiki-bits';
import { WikiSearch } from '@/src/components/wiki/wiki-search';
import { localePath } from '@/src/lib/i18n/locale-path';
import { serverT } from '@/src/lib/i18n/server-t';
import { breadcrumbJsonLd, itemListJsonLd } from '@/src/lib/seo/jsonld';
import { langParam, metadataFor } from '@/src/lib/seo/meta';
import { WIKI_COPY } from '@/src/lib/wiki/copy';
import { WIKI, WIKI_CATEGORIES, WIKI_GROUPS, wikiIn, wikiLang, wikiPath, wikiText, wordOfDay } from '@/src/lib/wiki/pages';
import { wikiListMetadata } from '@/src/lib/wiki/seo';

/** Built ahead; drawn again within the hour so "Từ trong ngày" changes with the day in Vietnam. */
export const revalidate = 3600;

export const generateMetadata = metadataFor((locale) => wikiListMetadata(locale));

/** Pages named on each group's card. */
const TOP = 4;
const RECENT = 9;

export default async function WikiHome({ params }: { params: Promise<{ lang?: string }> }) {
    const locale = langParam(await params);
    const lang = wikiLang(locale);
    const copy = WIKI_COPY[lang];
    const word = wordOfDay(new Date());
    const wordText = word ? wikiText(word, locale) : null;
    return (
        <WikiFrame
            jsonLd={[
                breadcrumbJsonLd([{ name: serverT(locale)('nav.home'), path: localePath('/', locale) }, { name: copy.name }]),
                itemListJsonLd(copy.name, WIKI_CATEGORIES.map((c) => localePath(`/wiki/${c}`, lang))),
            ]}
        >
            {/* The wiki is written in Vietnamese and English; the page around it may be Arabic. */}
            <div lang={lang} dir="ltr">
                <header className={`${CARD} p-4 sm:p-6 lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] lg:items-start lg:gap-8`}>
                    <div className="flex items-center gap-4">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src="/brand/chip-fox/chip-think.svg" width={96} height={96} alt="" decoding="async" className="h-16 w-16 shrink-0 object-contain sm:h-24 sm:w-24" />
                        <div className="min-w-0">
                            <h1 className="text-2xl font-bold text-color_text sm:text-3xl">{copy.name}</h1>
                            <p className="mt-1 text-sm text-color_text_sec sm:text-base">{copy.intro}</p>
                        </div>
                    </div>
                    <div className="mt-4 lg:mt-0">
                        <WikiSearch lang={lang} copy={copy.search} categories={Object.fromEntries(WIKI_CATEGORIES.map((c) => [c, copy.categories[c].name]))} />
                        <div className="mt-3 flex flex-wrap gap-2">
                            <RandomButton locale={locale} />
                            <Link href="/news" className={PLAIN_BUTTON}>
                                <span aria-hidden="true">📰</span> {copy.news}
                            </Link>
                        </div>
                    </div>
                </header>

                <div className={`mt-4 flex flex-col ${COLUMNS}`}>
                    <div className="order-2 mt-4 min-w-0 lg:order-none lg:mt-0">
                        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                            {WIKI_GROUPS.map((group) => {
                                const pages = WIKI.filter((p) => group.categories.includes(p.category));
                                const many = group.categories.length > 1;
                                return (
                                    <section key={group.id} aria-labelledby={`group-${group.id}`} data-testid="wiki-group" className={`${CARD} flex min-w-0 flex-col p-4`}>
                                        <h2 id={`group-${group.id}`} className="flex items-center gap-2.5 text-lg font-bold text-color_text">
                                            <span aria-hidden="true" className="text-2xl">{group.icon}</span>
                                            {copy.groups[group.id].name}
                                            <span className="ms-auto text-sm font-normal text-color_text_sec">{copy.pages(pages.length)}</span>
                                        </h2>
                                        <p className="mt-1 text-sm text-color_text_sec">{copy.groups[group.id].line}</p>
                                        <ul className="mb-3 mt-1.5">
                                            {pages.slice(0, TOP).map((p) => {
                                                const { lang: written, text } = wikiText(p, locale);
                                                return (
                                                    <li key={wikiPath(p)}>
                                                        <Link href={wikiPath(p)} lang={written} className={`flex min-h-11 items-center font-medium text-color_accent underline-offset-4 hover:underline lg:min-h-9 ${FOCUS}`}>
                                                            {text.title}
                                                        </Link>
                                                    </li>
                                                );
                                            })}
                                        </ul>
                                        <div className="mt-auto flex flex-wrap gap-2">
                                            {group.categories.map((c) => (
                                                <Link key={c} href={`/wiki/${c}`} aria-label={many ? undefined : `${copy.all}: ${copy.categories[c].name}`} className={`${PLAIN_BUTTON} flex-1 whitespace-nowrap px-3`}>
                                                    {many ? copy.categories[c].name : copy.all}
                                                    {many ? <span className="font-normal text-color_text_sec">{wikiIn(c).length}</span> : null}
                                                </Link>
                                            ))}
                                        </div>
                                    </section>
                                );
                            })}
                        </div>
                    </div>
                    <aside className="contents lg:grid lg:min-w-0 lg:gap-4">
                        {word && wordText ? (
                            <section aria-labelledby="word" data-testid="wiki-word" className={`${CARD} order-1 border-s-4 border-s-color_accent p-4`}>
                                <h2 id="word" className="text-sm font-semibold text-color_accent">{copy.word}</h2>
                                <div lang={wordText.lang}>
                                    <Link href={wikiPath(word)} className={`mt-1 inline-flex min-h-11 items-center text-2xl font-bold text-color_text underline-offset-4 hover:underline ${FOCUS}`}>
                                        {wordText.text.title}
                                    </Link>
                                    <p className="text-color_text_sec">{wordText.text.summary}</p>
                                </div>
                            </section>
                        ) : null}
                        <section aria-labelledby="recent" className="order-3 mt-4 min-w-0 lg:mt-0">
                            <h2 id="recent" className="mb-2.5 text-lg font-bold text-color_text">{copy.recent}</h2>
                            <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
                                {WIKI.slice(0, RECENT).map((p, i) => (
                                    // As many as stand beside the groups on a laptop; phones show them all.
                                    <li key={wikiPath(p)} className={`min-w-0 ${i > 3 ? 'lg:hidden' : ''}`}>
                                        <WikiCard page={p} locale={locale} showCategory />
                                    </li>
                                ))}
                            </ul>
                        </section>
                    </aside>
                </div>
            </div>
        </WikiFrame>
    );
}
