import Link from '@/src/components/locale-link';
import { Footer } from '@/src/components/footer';
import { Navbar } from '@/src/components/navbar/navbar';
import { CARD, FOCUS, NewsCard, PlayButton } from '@/src/components/news/news-bits';
import { serverT } from '@/src/lib/i18n/server-t';
import { localePath } from '@/src/lib/i18n/locale-path';
import { NEWS, NEWS_TOPICS, newsCover, newsPath, type NewsMeta, type NewsTopic } from '@/src/lib/news/articles';
import { topicRows } from '@/src/lib/news/rows';
import { newsCard } from '@/src/lib/news/read';
import { breadcrumbJsonLd, itemListJsonLd, jsonLdText } from '@/src/lib/seo/jsonld';
import { langParam, metadataFor, seoMetadata } from '@/src/lib/seo/meta';

/** Bài Viết từ Chip (docs/nghiep-vu/94-tin-cua-chip.md): the articles are in the code, so the page is built once per deploy. */
export const dynamic = 'force-static';

export const generateMetadata = metadataFor((locale) => seoMetadata('news', undefined, { locale }));

/** Width of a topic: its number of cards, so topics share rows instead of leaving holes (3 columns at lg, 6 at xl). */
const LG = ['', 'lg:col-span-1', 'lg:col-span-2', 'lg:col-span-3'];
const LG_IN = ['', 'lg:grid-cols-1', 'lg:grid-cols-2', 'lg:grid-cols-3'];
const XL = ['', 'xl:col-span-1', 'xl:col-span-2', 'xl:col-span-3', 'xl:col-span-4', 'xl:col-span-5', 'xl:col-span-6'];
const XL_IN = ['', 'xl:grid-cols-1', 'xl:grid-cols-2', 'xl:grid-cols-3', 'xl:grid-cols-4', 'xl:grid-cols-5', 'xl:grid-cols-6'];

export default async function NewsPage({ params }: { params: Promise<{ lang?: string }> }) {
    const locale = langParam(await params);
    const t = serverT(locale);
    // The newest article opens the page; the others stand under their topic, newest first.
    const [lead, ...rest] = NEWS;
    const byTopic = NEWS_TOPICS.map((id): [NewsTopic, NewsMeta[]] => [id, rest.filter((n) => n.topic === id)]).filter(([, list]) => list.length > 0);
    // Until six stand under the topics: the topics side by side with wide cards, instead of a mostly empty row.
    const few = rest.length < 6;
    const topics = few
        ? byTopic.map(([id, list]) => ({ id, list, span: 1, side: true }))
        : topicRows(byTopic.map(([id, list]): [NewsTopic, number] => [id, list.length])).map(({ topic, span, wide }) => ({ id: topic, list: rest.filter((n) => n.topic === topic), span, side: wide }));
    const first = newsCard(lead, locale, t);

    return (
        <main className="relative min-h-screen bg-background pt-20 sm:pt-36 lg:pt-24">
            <Navbar />
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{
                    __html: jsonLdText([
                        breadcrumbJsonLd([{ name: t('nav.home'), path: localePath('/', locale) }, { name: t('nav.chip.news') }]),
                        itemListJsonLd(t('nav.chip.news'), NEWS.map((n) => localePath(newsPath(n.slug), locale))),
                    ]),
                }}
            />
            <div className="mx-auto w-full max-w-[1680px] px-4 lg:px-6 2xl:px-8">
                <header className="lg:flex lg:items-end lg:justify-between lg:gap-8">
                    <div>
                        <h1 className="text-2xl font-bold text-color_text sm:text-3xl">{t('nav.chip.news')}</h1>
                        <p className="mt-1 max-w-2xl text-sm text-color_text_sec sm:text-base">{t('news.intro')}</p>
                    </div>
                    <nav aria-label={t('news.topics')} className="-mx-4 mt-3 overflow-x-auto px-4 lg:mx-0 lg:mt-0 lg:px-0">
                        <ul className="flex w-max gap-2">
                            {topics.map(({ id }) => (
                                <li key={id}>
                                    <a href={`#${id}`} className={`flex min-h-11 items-center whitespace-nowrap rounded-full border border-border_detail bg-color_sec px-4 text-sm font-medium text-color_text hover:bg-color_hover ${FOCUS}`}>
                                        {t(`news.topic.${id}`)}
                                    </a>
                                </li>
                            ))}
                        </ul>
                    </nav>
                </header>

                <article className={`${CARD} group relative mt-4 overflow-hidden transition hover:border-color_accent sm:flex`}>
                    <div className="aspect-[2/1] overflow-hidden sm:aspect-auto sm:w-2/5">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={newsCover(lead)} width={600} height={450} alt="" fetchPriority="high" decoding="async" className="h-full max-h-72 w-full object-cover xl:max-h-56" />
                    </div>
                    <div className="flex min-w-0 flex-1 flex-col justify-center p-4 sm:p-6">
                        <p className="text-xs font-semibold uppercase tracking-wide text-color_accent">{t(`news.topic.${lead.topic}`)}</p>
                        <h2 className="mt-1 text-xl font-bold text-color_text sm:text-2xl xl:text-3xl">
                            <Link href={newsPath(lead.slug)} className={`after:absolute after:inset-0 after:content-[''] ${FOCUS}`}>
                                {first.title}
                            </Link>
                        </h2>
                        <p className="mt-2 max-w-2xl text-color_text_sec">{first.dek}</p>
                        <div className="relative z-10 mt-4 w-fit">
                            <PlayButton news={lead} t={t} />
                        </div>
                    </div>
                </article>

                <div className={`mt-6 grid gap-x-4 gap-y-6 lg:grid-flow-row-dense ${few ? (topics.length === 2 ? 'lg:grid-cols-2' : 'lg:grid-cols-3') : 'lg:grid-cols-3 xl:grid-cols-6'}`}>
                    {topics.map(({ id, list, span, side }) => {
                        const lg = Math.min(list.length, 3);
                        const xl = Math.min(list.length, 6);
                        return (
                            <section key={id} id={id} aria-labelledby={`${id}-title`} className={`min-w-0 scroll-mt-24 ${few ? '' : `${LG[lg]} ${XL[span]}`}`}>
                                <h2 id={`${id}-title`} className="mb-2.5 text-lg font-bold text-color_text">
                                    {t(`news.topic.${id}`)}
                                </h2>
                                <div className={few ? 'grid gap-3' : `grid gap-3 sm:grid-cols-2 lg:gap-4 ${LG_IN[lg]} ${XL_IN[xl]}`}>
                                    {list.map((n) => (
                                        <NewsCard key={n.no} news={n} locale={locale} t={t} side={side} />
                                    ))}
                                </div>
                            </section>
                        );
                    })}
                </div>
            </div>
            <div className="mt-16">
                <Footer />
            </div>
        </main>
    );
}
