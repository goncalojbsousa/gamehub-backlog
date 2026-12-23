import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { notFound } from 'next/navigation';
import Link from '@/src/components/locale-link';
import { Footer } from '@/src/components/footer';
import { Navbar } from '@/src/components/navbar/navbar';
import { CARD, FOCUS, NewsCard, PlayButton } from '@/src/components/news/news-bits';
import { ShareRow } from '@/src/components/news/share-row';
import { OG_LOCALES } from '@/src/constants/ogLocales';
import { serverT } from '@/src/lib/i18n/server-t';
import { localePath } from '@/src/lib/i18n/locale-path';
import { NEWS, NEWS_LOCALES, findNews, newsCover, newsOgImage, newsPath, newsShots, relatedNews } from '@/src/lib/news/articles';
import { newsIntros } from '@/src/lib/news/intros';
import { newsGameTitle, newsLang, newsText } from '@/src/lib/news/read';
import { ORGANIZATION_ID, breadcrumbJsonLd, jsonLdText } from '@/src/lib/seo/jsonld';
import { langParam, pageMeta } from '@/src/lib/seo/meta';
import { absoluteUrl } from '@/src/lib/site';

/** Every article is known at build time (src/lib/news/articles.ts); any other address is a 404. */
export const dynamic = 'force-static';
export const dynamicParams = false;
export const generateStaticParams = () => NEWS.map(({ slug }) => ({ slug }));

interface PageProps {
    params: Promise<{ slug: string; lang?: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
    const p = await params;
    const news = findNews(p.slug);
    if (!news) return { title: 'Game9K', robots: { index: false } };
    // The ten languages that show the English article name /en/news/… as the canonical one.
    const lang = newsLang(langParam(p));
    const text = newsText(news, lang);
    const meta = pageMeta({
        title: text.title,
        description: text.dek,
        path: newsPath(news.slug),
        locale: lang,
        only: NEWS_LOCALES,
        images: [{ url: newsOgImage(news, lang), width: 1200, height: 630, alt: text.title }],
        card: 'summary_large_image',
    });
    return { ...meta, openGraph: { ...meta.openGraph, type: 'article', publishedTime: `${news.date}:00+07:00`, locale: OG_LOCALES[lang] } };
}

function Block({ id, title, children, className = '' }: { id: string; title: string; children: ReactNode; className?: string }) {
    return (
        <section id={id} className={`${CARD} min-w-0 scroll-mt-24 p-4 sm:p-5 ${className}`}>
            <h2 className="mb-3 text-lg font-bold text-color_text">{title}</h2>
            {children}
        </section>
    );
}

export default async function NewsArticlePage({ params }: PageProps) {
    const p = await params;
    const news = findNews(p.slug);
    if (!news) notFound();
    const locale = langParam(p);
    const lang = newsLang(locale);
    const t = serverT(locale);
    const text = newsText(news, locale);
    const [shot, ...moreShots] = newsShots(news).map((src, i) => ({ src, says: news.shots[i][lang] }));
    const heads = {
        story: t('news.story'),
        steps: text.heads?.steps ?? t('news.steps'),
        tips: text.heads?.tips ?? t('news.tips'),
        facts: text.heads?.facts ?? t('news.facts'),
    };
    const game = newsGameTitle(news, t);
    const share = {
        kind: 'GAME' as const,
        gameSlug: news.game ?? undefined,
        // Names this article (sharedNews in src/lib/news/articles.ts): the link opens the article, the game one tap away.
        score: news.no,
        title: text.title,
        text: text.dare,
        fallbackPath: localePath(newsPath(news.slug), locale),
        article: news.slug,
        intros: newsIntros(news, locale, t, serverT('en')),
    };
    const day = new Intl.DateTimeFormat(lang === 'vi' ? 'vi' : 'en-GB', { day: 'numeric', month: 'numeric', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${news.date}:00Z`));
    const url = absoluteUrl(localePath(newsPath(news.slug), lang));

    return (
        <main className="relative min-h-screen bg-background pt-20 sm:pt-36 lg:pt-24">
            <Navbar />
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{
                    __html: jsonLdText([
                        breadcrumbJsonLd([
                            { name: t('nav.home'), path: localePath('/', locale) },
                            { name: t('nav.chip.news'), path: localePath('/news', locale) },
                            { name: text.title },
                        ]),
                        {
                            '@context': 'https://schema.org',
                            '@type': 'BlogPosting',
                            headline: text.title,
                            description: text.dek,
                            image: absoluteUrl(newsOgImage(news, lang)),
                            datePublished: `${news.date}:00+07:00`,
                            inLanguage: lang,
                            mainEntityOfPage: url,
                            author: { '@id': ORGANIZATION_ID },
                            publisher: { '@id': ORGANIZATION_ID },
                        },
                    ]),
                }}
            />
            <div className="mx-auto w-full max-w-[1680px] px-4 lg:px-6 2xl:px-8">
                <Link href="/news" className={`inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-color_text_sec hover:text-color_text ${FOCUS}`}>
                    <span aria-hidden="true" className="rtl:rotate-180">←</span> {t('nav.chip.news')}
                </Link>
                {locale !== lang ? <p className="mb-2 text-sm text-color_text_sec">{t('news.english')}</p> : null}

                <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start lg:gap-x-5 xl:grid-cols-[minmax(0,1fr)_24rem] 2xl:grid-cols-[minmax(0,1fr)_26rem]">
                    {/* dir: the English article stays left to right on the Arabic page. */}
                    <article lang={lang} dir="ltr" className="grid min-w-0 gap-4">
                        <header className={`${CARD} overflow-hidden xl:grid xl:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]`}>
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                                src={newsCover(news)}
                                width={600}
                                height={450}
                                alt={game ?? ''}
                                fetchPriority="high"
                                decoding="async"
                                className="aspect-[2/1] w-full object-cover [@media(max-height:600px)]:aspect-[7/2] sm:max-h-72 xl:aspect-auto xl:h-full xl:max-h-none"
                            />
                            <div className="p-4 sm:p-6">
                                <p className="text-xs font-semibold uppercase tracking-wide text-color_accent">
                                    <bdi lang={locale}>{t(`news.topic.${news.topic}`)}</bdi> · <time dateTime={news.date.slice(0, 10)}>{day}</time>
                                </p>
                                <h1 className="mt-1 text-[1.375rem] font-bold leading-tight text-color_text sm:text-3xl">{text.title}</h1>
                                <p className="mt-2 text-color_text_sec">{text.dek}</p>
                                <div className="mt-4">
                                    <PlayButton news={news} t={t} big />
                                </div>
                                <div className="mt-4">
                                    <ShareRow target={share} surface="news-top" />
                                </div>
                            </div>
                        </header>

                        <nav aria-label={t('news.contents')} className="-mx-4 overflow-x-auto px-4 lg:mx-0 lg:px-0">
                            <ul lang={locale} className="flex w-max gap-2">
                                {(['story', 'steps', 'tips', 'facts'] as const).map((id) => (
                                    <li key={id}>
                                        <a href={`#${id}`} className={`flex min-h-11 items-center whitespace-nowrap rounded-full border border-border_detail bg-color_sec px-4 text-sm font-medium text-color_text hover:bg-color_hover ${FOCUS}`}>
                                            {heads[id]}
                                        </a>
                                    </li>
                                ))}
                            </ul>
                        </nav>

                        <section id="story" className={`${CARD} flex min-w-0 scroll-mt-24 gap-4 p-4 sm:p-5`}>
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src="/brand/chip-fox/chip-wave.svg" width={120} height={120} alt="" loading="lazy" decoding="async" className="hidden h-32 w-32 shrink-0 object-contain sm:block" />
                            <div className="min-w-0">
                                <h2 className="mb-2 flex items-center gap-2 text-lg font-bold text-color_text">
                                    <span aria-hidden="true" className="sm:hidden">🦊</span>
                                    {t('news.story')}
                                </h2>
                                <div className="grid max-w-3xl gap-2.5 text-[17px] leading-relaxed text-color_text">
                                    {text.story.map((line) => (
                                        <p key={line}>{line}</p>
                                    ))}
                                </div>
                            </div>
                        </section>

                        <div className={shot ? 'grid gap-4 xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] xl:items-stretch' : 'grid gap-4'}>
                            <Block id="steps" title={heads.steps}>
                                <ol className="grid gap-3">
                                    {text.steps.map((step, i) => (
                                        <li key={step} className="flex gap-3 text-color_text">
                                            <span aria-hidden="true" className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-color_accent text-sm font-bold text-white dark:text-background">
                                                {i + 1}
                                            </span>
                                            <span className="min-w-0 leading-relaxed">{step}</span>
                                        </li>
                                    ))}
                                </ol>
                                {/* The button again where the rules end, as Poki's blog repeats its own. */}
                                <div className="mt-5">
                                    <PlayButton news={news} t={t} />
                                </div>
                            </Block>
                            {shot ? (
                                <figure className={`${CARD} flex min-w-0 flex-col overflow-hidden`}>
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    <img src={shot.src} width={720} height={720} alt={shot.says} loading="lazy" decoding="async" className="aspect-square w-full flex-1 object-cover sm:max-h-[28rem] xl:max-h-none" />
                                    <figcaption className="p-3 text-sm text-color_text_sec">{shot.says}</figcaption>
                                </figure>
                            ) : null}
                        </div>

                        {moreShots.length ? (
                            <div className="grid gap-4 sm:grid-cols-2">
                                {moreShots.map(({ src, says }) => (
                                    <figure key={src} className={`${CARD} min-w-0 overflow-hidden`}>
                                        {/* eslint-disable-next-line @next/next/no-img-element */}
                                        <img src={src} width={720} height={720} alt={says} loading="lazy" decoding="async" className="aspect-[4/3] w-full object-cover" />
                                        <figcaption className="p-3 text-sm text-color_text_sec">{says}</figcaption>
                                    </figure>
                                ))}
                            </div>
                        ) : null}

                        <div className="grid gap-4 xl:grid-cols-2">
                            <Block id="tips" title={heads.tips}>
                                <ul className="grid gap-2.5">
                                    {text.tips.map((tip) => (
                                        <li key={tip} className="flex gap-2.5 leading-relaxed text-color_text">
                                            <span aria-hidden="true">⭐</span>
                                            <span className="min-w-0">{tip}</span>
                                        </li>
                                    ))}
                                </ul>
                            </Block>
                            <Block id="facts" title={heads.facts}>
                                <ul className="grid gap-2.5">
                                    {text.facts.map((fact) => (
                                        <li key={fact} className="flex gap-2.5 leading-relaxed text-color_text">
                                            <span aria-hidden="true">🔎</span>
                                            <span className="min-w-0">{fact}</span>
                                        </li>
                                    ))}
                                </ul>
                                {text.note ? <p className="mt-3 border-t border-border_detail pt-3 text-sm text-color_text_sec">{text.note}</p> : null}
                            </Block>
                        </div>

                        <section className={`${CARD} flex min-w-0 items-center gap-4 p-4 sm:p-5`}>
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src="/brand/chip-fox/chip-cheer.svg" width={120} height={120} alt="" loading="lazy" decoding="async" className="hidden h-36 w-36 shrink-0 object-contain sm:block" />
                            <div className="grid min-w-0 flex-1 gap-4 xl:grid-cols-2 xl:items-center">
                                <div>
                                    <p className="text-lg font-semibold text-color_text">{text.dare}</p>
                                    <div className="mt-3">
                                        <PlayButton news={news} t={t} big />
                                    </div>
                                </div>
                                <ShareRow target={share} surface="news-end" />
                            </div>
                        </section>

                        {/* Doc 95 · "Góp ý cùng Chip" is mounted here by its own PR: after the last play button, before the related articles. */}
                    </article>

                    <aside className="mt-4 grid min-w-0 gap-4 lg:mt-0">
                        <dl lang={lang} dir="ltr" className={`${CARD} grid gap-3 p-4 text-sm`}>
                            <div>
                                <dt className="font-semibold text-color_text">{t('news.who')}</dt>
                                <dd className="mt-0.5 text-color_text_sec">{text.who}</dd>
                            </div>
                            <div>
                                <dt className="font-semibold text-color_text">{t('news.time')}</dt>
                                <dd className="mt-0.5 text-color_text_sec">{text.time}</dd>
                            </div>
                            {news.twoPlayers ? <p className="font-medium text-color_text">👥 {t('news.two')}</p> : null}
                        </dl>
                        <section aria-labelledby="more-news">
                            <h2 id="more-news" className="mb-2.5 text-lg font-bold text-color_text">
                                {t('news.more')}
                            </h2>
                            <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
                                {relatedNews(news, 7).map((n) => (
                                    <li key={n.no} className="min-w-0">
                                        <NewsCard news={n} locale={locale} t={t} side />
                                    </li>
                                ))}
                            </ul>
                            <Link href="/news" className={`mt-3 flex min-h-11 items-center justify-center rounded-lg border border-border_detail bg-color_sec px-4 font-medium text-color_text hover:bg-color_hover ${FOCUS}`}>
                                {t('news.all')}
                            </Link>
                        </section>
                    </aside>
                </div>
            </div>
            <div className="mt-16">
                <Footer />
            </div>
        </main>
    );
}
