import Link from '@/src/components/locale-link';
import { CARD, FOCUS } from '@/src/components/news/news-bits';
import { Shelf } from '@/src/components/wiki/bookshelf';
import { PLAIN_BUTTON, RandomButton, WikiFrame, iconOf } from '@/src/components/wiki/wiki-bits';
import { WikiSearch } from '@/src/components/wiki/wiki-search';
import { localePath } from '@/src/lib/i18n/locale-path';
import { serverT } from '@/src/lib/i18n/server-t';
import { breadcrumbJsonLd, itemListJsonLd } from '@/src/lib/seo/jsonld';
import { langParam, metadataFor } from '@/src/lib/seo/meta';
import { WIKI_COPY } from '@/src/lib/wiki/copy';
import { WIKI, WIKI_CATEGORIES, dayPicks, wikiIn, wikiLang, wikiPath, wikiText, wordOfDay } from '@/src/lib/wiki/pages';
import { wikiListMetadata } from '@/src/lib/wiki/seo';

/** Built ahead; drawn again within the hour so the day's word and books change with the day in Vietnam. */
export const revalidate = 3600;

export const generateMetadata = metadataFor((locale) => wikiListMetadata(locale));

/** Books of a section shown here; the rest are in its own page. Two boards of five on a laptop. */
const PER_SECTION = 10;
const NEW = 10;
const PICKS = 3;

/** The library of Game9K (doc 117): Chip the librarian, two shelves of the day, then a bookcase per section. */
export default async function WikiHome({ params }: { params: Promise<{ lang?: string }> }) {
    const locale = langParam(await params);
    const lang = wikiLang(locale);
    const copy = WIKI_COPY[lang];
    const now = new Date();
    const word = wordOfDay(now);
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
                <header className={`${CARD} p-4 sm:p-6 lg:grid lg:grid-cols-2 lg:items-center lg:gap-8`}>
                    <div className="flex items-center gap-4">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src="/brand/chip-fox/chip-wave.svg" width={112} height={112} alt={copy.librarian} decoding="async" className="h-20 w-20 shrink-0 object-contain sm:h-28 sm:w-28" />
                        <div className="min-w-0">
                            <h1 className="text-2xl font-bold text-color_text sm:text-3xl">{copy.name}</h1>
                            <p className="mt-1.5 rounded-2xl rounded-tl-none bg-color_hover px-3.5 py-2 text-[15px] text-color_text sm:text-base">{copy.hello}</p>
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

                <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1fr)_24.5rem] xl:grid-cols-[minmax(0,1fr)_24.5rem_minmax(0,1.6fr)]">
                    {word && wordText ? (
                        <section aria-labelledby="word" data-testid="wiki-word" className={`${CARD} border-s-4 border-s-color_accent p-4`}>
                            <h2 id="word" className="text-sm font-semibold text-color_accent">{copy.word}</h2>
                            <div lang={wordText.lang}>
                                <Link href={wikiPath(word)} className={`mt-1 inline-flex min-h-11 items-center text-2xl font-bold leading-tight text-color_text underline-offset-4 hover:underline ${FOCUS}`}>
                                    {wordText.text.title}
                                </Link>
                                <p className="mt-1 text-color_text_sec">{wordText.text.summary}</p>
                            </div>
                        </section>
                    ) : null}
                    <section aria-labelledby="picks" className={`${CARD} min-w-0 p-4`}>
                        <h2 id="picks" className="mb-2.5 text-lg font-bold text-color_text">
                            <span aria-hidden="true">🦊</span> {copy.picks}
                        </h2>
                        <Shelf pages={dayPicks(now, PICKS)} locale={locale} label={copy.picks} />
                    </section>
                    <section aria-labelledby="new" className={`${CARD} min-w-0 p-4 lg:col-span-2 xl:col-span-1`}>
                        <h2 id="new" className="mb-2.5 text-lg font-bold text-color_text">
                            <span aria-hidden="true">✨</span> {copy.recent}
                        </h2>
                        <Shelf pages={WIKI.slice(0, NEW)} locale={locale} label={copy.recent} />
                    </section>
                </div>

                <div className="mt-4 grid gap-4 lg:grid-cols-2">
                    {WIKI_CATEGORIES.map((c) => {
                        const pages = wikiIn(c);
                        const { section, line } = copy.categories[c];
                        return (
                            <section key={c} aria-labelledby={`section-${c}`} data-testid="wiki-section" className={`${CARD} flex min-w-0 flex-col p-4`}>
                                <div className="flex items-start gap-3">
                                    <span aria-hidden="true" className="text-3xl leading-none">{iconOf(c)}</span>
                                    <div className="min-w-0 flex-1">
                                        <h2 id={`section-${c}`} className="text-lg font-bold leading-tight text-color_text sm:text-xl">{section}</h2>
                                        <p className="text-sm text-color_text_sec">{line}</p>
                                    </div>
                                    <span className="shrink-0 text-sm text-color_text_sec">{copy.pages(pages.length)}</span>
                                </div>
                                {pages.length ? (
                                    <>
                                        <div className="my-3">
                                            <Shelf pages={pages.slice(0, PER_SECTION)} locale={locale} label={section} rows />
                                        </div>
                                        <Link href={`/wiki/${c}`} aria-label={`${copy.all}: ${section}`} className={`${PLAIN_BUTTON} mt-auto`}>
                                            {copy.all}
                                        </Link>
                                    </>
                                ) : null}
                            </section>
                        );
                    })}
                </div>
            </div>
        </WikiFrame>
    );
}
