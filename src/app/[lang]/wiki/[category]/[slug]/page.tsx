import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from '@/src/components/locale-link';
import { CARD, FOCUS } from '@/src/components/news/news-bits';
import { WarmLink } from '@/src/components/play/warm-link';
import { ShareRow } from '@/src/components/news/share-row';
import { GuideVideos } from '@/src/components/guide-videos/guide-videos';
import { MarkdownBody } from '@/src/components/wiki/markdown-body';
import { WikiQuiz } from '@/src/components/wiki/wiki-quiz';
import { COLUMNS, RandomButton, WikiCard, WikiFrame, iconOf } from '@/src/components/wiki/wiki-bits';
import { localePath } from '@/src/lib/i18n/locale-path';
import { serverT } from '@/src/lib/i18n/server-t';
import { findNews, newsCoverSmall, newsPath } from '@/src/lib/news/articles';
import { newsText } from '@/src/lib/news/read';
import { breadcrumbJsonLd } from '@/src/lib/seo/jsonld';
import { langParam } from '@/src/lib/seo/meta';
import { WIKI_COPY, wikiDay } from '@/src/lib/wiki/copy';
import { wikiGames, wikiInfobox, type WikiGame } from '@/src/lib/wiki/games';
import { wikiIntros } from '@/src/lib/wiki/intros';
import { parseMarkdown, plain } from '@/src/lib/wiki/markdown';
import { WIKI, WIKI_LOCALES, findWiki, readingMinutes, relatedWiki, wikiKey, wikiLang, wikiPath, wikiSharePage, wikiText } from '@/src/lib/wiki/pages';
import { wikiJsonLd, wikiMetadata } from '@/src/lib/wiki/seo';
import { linkTerms, termsFor } from '@/src/lib/wiki/terms';

/** The game facts follow the catalogue (an admin's age rating, a hidden game), so a built page is drawn again within the hour. */
export const revalidate = 3600;

interface PageProps {
    params: Promise<{ category: string; slug: string; lang?: string }>;
}

/**
 * Vietnamese and English are built ahead. The ten other languages show the English page and are built on first visit:
 * twelve times every page would only slow the build. `lang` is named here, over the layout's twelve: when one language
 * returned nothing, Next built none ahead.
 */
export const generateStaticParams = () => WIKI_LOCALES.flatMap((lang) => WIKI.map(({ category, slug }) => ({ lang, category, slug })));

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
    const p = await params;
    const page = findWiki(p.category, p.slug);
    return page ? wikiMetadata(page, langParam(p)) : { title: 'Game9K', robots: { index: false } };
}

function InfoList({ facts }: { facts: Array<[string, string]> }) {
    return (
        <dl className="grid divide-y divide-border_detail text-[15px]">
            {facts.map(([label, value]) => (
                <div key={label} className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-3 py-2">
                    <dt className="text-color_text_sec">{label}</dt>
                    <dd className="font-medium text-color_text [overflow-wrap:anywhere]">{value}</dd>
                </div>
            ))}
        </dl>
    );
}

export default async function WikiArticle({ params }: PageProps) {
    const p = await params;
    const page = findWiki(p.category, p.slug);
    if (!page) notFound();
    const locale = langParam(p);
    const ui = wikiLang(locale);
    const { lang, text } = wikiText(page, locale);
    // Around the text: the page's own language; inside it: the language it is written in.
    const copy = WIKI_COPY[ui];
    const inner = WIKI_COPY[lang];
    const t = serverT(locale);
    const games = await wikiGames(page, lang, serverT(lang));
    const facts = wikiInfobox(page, text.infobox, games);
    const blocks = parseMarkdown(text.body);
    const contents = blocks.flatMap((b) => (b.kind === 'heading' && b.level === 2 ? [b] : []));
    const news = (page.newsSlugs ?? []).flatMap((slug) => findNews(slug) ?? []);
    const related = relatedWiki(page, 6);
    // Only Khoa Game Wiki shares a game. WIKI has no score: GAME + score is
    // reserved for a News article.
    const shareGame = page.category === 'games' ? page.gameIds?.find((id) => wikiSharePage(id) === page) : undefined;
    const share = shareGame
        ? {
              kind: 'WIKI' as const,
              gameSlug: shareGame,
              title: text.title,
              text: text.summary,
              fallbackPath: localePath(wikiPath(page), locale),
              article: wikiKey(page),
              intros: wikiIntros(page, lang),
          }
        : undefined;
    const play = (game: WikiGame, big: boolean) => (
        <WarmLink
            href={game.href}
            url={game.url}
            data-wiki-play={game.id}
            aria-label={inner.playGame(game.title)}
            className={`inline-flex items-center justify-center gap-2 rounded-lg bg-color_accent font-bold text-white transition hover:brightness-110 dark:text-background ${FOCUS} ${big ? 'min-h-12 px-6 text-base' : 'min-h-11 px-4 text-sm'}`}
        >
            <span aria-hidden="true">▶</span> {inner.play}
        </WarmLink>
    );
    const category = copy.categories[page.category].section;

    return (
        <WikiFrame
            jsonLd={[
                breadcrumbJsonLd([
                    { name: t('nav.home'), path: localePath('/', locale) },
                    { name: copy.name, path: localePath('/wiki', locale) },
                    { name: category, path: localePath(`/wiki/${page.category}`, locale) },
                    { name: text.title },
                ]),
                wikiJsonLd(page, locale),
            ]}
        >
            <div lang={ui} dir="ltr">
                <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-x-2 text-sm font-medium text-color_text_sec">
                    <Link href="/wiki" className={`inline-flex min-h-11 items-center hover:text-color_text ${FOCUS}`}>{copy.name}</Link>
                    <span aria-hidden="true">›</span>
                    <Link href={`/wiki/${page.category}`} className={`inline-flex min-h-11 items-center hover:text-color_text ${FOCUS}`}>{category}</Link>
                </nav>
                {lang !== ui ? <p data-testid="wiki-only-vi" className={`${CARD} mb-3 px-4 py-2.5 text-sm text-color_text`}>{copy.onlyVietnamese}</p> : null}

                <div className={COLUMNS}>
                    <article lang={lang} className="min-w-0">
                        <header className={`${CARD} p-4 sm:p-6`}>
                            <div className="flex items-start gap-4">
                                <span aria-hidden="true" className="hidden text-5xl leading-none sm:block">{iconOf(page.category)}</span>
                                <div className="min-w-0">
                                    <h1 className="text-2xl font-bold leading-tight text-color_text sm:text-4xl">{text.title}</h1>
                                    <p className="mt-2 text-[17px] text-color_text_sec">{text.summary}</p>
                                    <p className="mt-1.5 text-sm text-color_text_sec">{inner.minutes(readingMinutes(text))}</p>
                                    {page.category === 'games' && games[0] ? <div className="mt-4">{play(games[0], true)}</div> : null}
                                    {share ? (
                                        <div className="mt-4">
                                            <ShareRow target={share} surface="wiki-top" />
                                        </div>
                                    ) : null}
                                </div>
                            </div>
                        </header>

                        {facts.length ? (
                            <details data-testid="wiki-info-fold" className={`${CARD} group mt-3 px-4 lg:hidden`}>
                                <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 font-bold text-color_text [&::-webkit-details-marker]:hidden">
                                    {inner.info}
                                    <span aria-hidden="true" className="text-color_text_sec transition-transform group-open:rotate-90">▸</span>
                                </summary>
                                <div className="pb-2">
                                    <InfoList facts={facts} />
                                </div>
                            </details>
                        ) : null}

                        <div className={`${CARD} mt-3 p-4 sm:p-6 lg:mt-4 ${contents.length > 1 ? 'xl:grid xl:grid-cols-[13rem_minmax(0,1fr)] xl:items-start xl:gap-8' : ''}`}>
                            {contents.length > 1 ? (
                                <nav aria-label={inner.contents} className="hidden xl:sticky xl:top-28 xl:block">
                                    <p className="mb-1 text-sm font-semibold text-color_text_sec">{inner.contents}</p>
                                    <ul>
                                        {contents.map((h) => (
                                            <li key={h.id}>
                                                <a href={`#${h.id}`} className={`flex min-h-9 items-center text-[15px] leading-snug text-color_text underline-offset-4 hover:underline ${FOCUS}`}>{plain(h.text)}</a>
                                            </li>
                                        ))}
                                    </ul>
                                </nav>
                            ) : null}
                            <div className="min-w-0 max-w-[46rem]">
                                <MarkdownBody blocks={linkTerms(blocks, termsFor(page, locale), lang)} lang={lang} />
                                {text.quiz?.length ? <WikiQuiz questions={text.quiz} copy={inner.quiz} /> : null}
                                {page.sources.length ? (
                                    <section aria-labelledby="sources" className="mt-8 border-t border-border_detail pt-4">
                                        <h2 id="sources" className="text-lg font-bold text-color_text">{inner.sources}</h2>
                                        <ol className="mt-1 list-decimal ps-6 text-[15px] text-color_text_sec">
                                            {page.sources.map((s) => (
                                                <li key={s.url}>
                                                    <a href={s.url} target="_blank" rel="noopener nofollow" className={`inline-block min-h-11 content-center text-color_accent underline underline-offset-4 hover:no-underline [overflow-wrap:anywhere] ${FOCUS}`}>
                                                        {s.title}
                                                    </a>{' '}
                                                    ({inner.accessed(wikiDay(s.accessed, lang))})
                                                </li>
                                            ))}
                                        </ol>
                                    </section>
                                ) : null}
                                <p className="mt-6 text-sm text-color_text_sec">
                                    <time dateTime={page.updated}>{inner.updated(wikiDay(page.updated, lang))}</time>
                                </p>
                            </div>
                        </div>

                        {/* Doc 159 · The game's guide videos, as on its play page. Only on a page about one game: elsewhere (a cell, a planet) the first related game is not what the reader is on. */}
                        {page.category === 'games' && games[0] ? <GuideVideos gameSlug={games[0].id} cover={games[0].image} path={wikiPath(page)} locale={locale} /> : null}
                    </article>

                    <aside className="mt-4 grid min-w-0 gap-4 lg:mt-0">
                        {facts.length ? (
                            <section lang={lang} aria-label={inner.info} data-testid="wiki-info" className={`${CARD} hidden px-4 pb-2 pt-3 lg:block`}>
                                <h2 className="text-lg font-bold text-color_text">{inner.info}</h2>
                                <InfoList facts={facts} />
                            </section>
                        ) : null}
                        {games.length ? (
                            <section aria-labelledby="games" lang={lang}>
                                <h2 id="games" className="mb-2.5 text-lg font-bold text-color_text">{inner.games}</h2>
                                <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
                                    {games.map((g) => (
                                        <li key={g.id} className={`${CARD} flex min-w-0 overflow-hidden`}>
                                            {/* eslint-disable-next-line @next/next/no-img-element */}
                                            <img src={g.image} width={320} height={240} alt="" loading="lazy" decoding="async" className="w-32 shrink-0 object-cover" />
                                            <div className="grid min-w-0 flex-1 content-center gap-2 p-3">
                                                <p className="font-bold leading-snug text-color_text">{g.title}</p>
                                                <div>{play(g, false)}</div>
                                            </div>
                                        </li>
                                    ))}
                                </ul>
                            </section>
                        ) : null}
                        {news.length ? (
                            <section aria-labelledby="chip-news">
                                <h2 id="chip-news" className="mb-2.5 text-lg font-bold text-color_text">{copy.chipNews}</h2>
                                <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
                                    {news.map((n) => (
                                        <li key={n.slug} className="min-w-0">
                                            <Link href={newsPath(n.slug)} className={`${CARD} flex h-full min-h-20 overflow-hidden transition hover:border-color_accent ${FOCUS}`}>
                                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                                <img src={newsCoverSmall(n)} width={320} height={240} alt="" loading="lazy" decoding="async" className="w-24 shrink-0 object-cover" />
                                                <span className="min-w-0 self-center p-3 text-sm font-bold leading-snug text-color_text">{newsText(n, locale).title}</span>
                                            </Link>
                                        </li>
                                    ))}
                                </ul>
                            </section>
                        ) : null}
                        {related.length ? (
                            <section aria-labelledby="related">
                                <h2 id="related" className="mb-2.5 text-lg font-bold text-color_text">{copy.related}</h2>
                                <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
                                    {related.map((r) => (
                                        <li key={wikiPath(r)} className="min-w-0">
                                            <WikiCard page={r} locale={locale} showCategory />
                                        </li>
                                    ))}
                                </ul>
                            </section>
                        ) : null}
                        <RandomButton locale={locale} />
                    </aside>
                </div>
                {share ? (
                    <div className={`${CARD} mt-4 p-4 sm:p-6`}>
                        <ShareRow target={share} surface="wiki-end" />
                    </div>
                ) : null}
            </div>
        </WikiFrame>
    );
}
