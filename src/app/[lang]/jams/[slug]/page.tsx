import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Navbar } from '@/src/components/navbar/navbar';
import { Footer } from '@/src/components/footer';
import { langParam, pageMeta, pageText } from '@/src/lib/seo/meta';
import { localePath } from '@/src/lib/i18n/locale-path';
import { serverT } from '@/src/lib/i18n/server-t';
import type { TranslationKey } from '@/src/constants/translations';
import type { LocaleCode } from '@/src/constants/locales';
import { cardImageUrl } from '@/src/data/playcombo';
import { playHref } from '@/src/components/play/play-extras';
import { JAMS, dailyOrder, findJam, gridVisible, jamPhase, minutesOf, vnDayOf, type JamPhase } from '@/src/lib/jams/rules';
import { jamPublic, type JamCard, type JamPublic } from '@/src/lib/jams/server';
import { JAM_DEMO_NOW, demoCards, jamDemoOn } from '@/src/lib/jams/demo';
import { jamCopy, type JamCopy } from './copy';
import { JamFilter } from './jam-filter';

/**
 * Doc 70 · /jams/lunar-new-year-2027: the Tết Game Jam, drawn on the server.
 * Before 30/01: what the jam is, the schedule, the rules (with the Tết don'ts), the studio button.
 * From 30/01: the grid of games that passed QA, shuffled by day, filtered by genre, with players
 * and average play time. Jam scores only show from the results day, once published.
 * While a game is played, nothing of this page is around it (rule P2): the cards open /play.
 */

export const generateStaticParams = () => JAMS.map(({ slug }) => ({ slug }));

/** Rebuilt every 10 minutes: the phase, the day's order and the numbers move with the day. */
export const revalidate = 600;

interface PageProps {
    params: Promise<{ slug: string; lang?: string }>;
}

const SEO: Record<string, { title: TranslationKey; description: TranslationKey }> = {
    'lunar-new-year-2027': { title: 'seo.jam.lunarNewYear2027.title', description: 'seo.jam.lunarNewYear2027.description' },
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
    const p = await params;
    const jam = findJam(p.slug);
    const keys = jam ? SEO[jam.slug] : undefined;
    if (!jam || !keys) return { title: 'Game9K', robots: { index: false } };
    const locale = langParam(p);
    return pageMeta({ title: pageText(locale, keys.title), description: pageText(locale, keys.description), path: `/jams/${jam.slug}`, locale });
}

const fill = (text: string, values: Record<string, string | number>) => text.replace(/\{(\w+)\}/g, (m, k: string) => (k in values ? String(values[k]) : m));

// The festive band's button (docs/quy-tac/06: amber on the dark season band), and the page's secondary button.
const AMBER = 'inline-flex min-h-11 items-center justify-center rounded-lg bg-amber-300 px-5 text-[15px] font-bold text-stone-900 shadow hover:bg-amber-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-200';
const SECONDARY = 'inline-flex min-h-11 items-center justify-center rounded-lg border border-border_detail bg-color_sec px-4 text-sm font-semibold text-color_text hover:bg-color_hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_accent';
const BOX = 'rounded-xl border border-border_detail bg-color_sec p-5 sm:p-6';
const H2 = 'text-xl font-bold text-color_text';

export default async function JamPage({ params }: PageProps) {
    const p = await params;
    const jam = findJam(p.slug);
    if (!jam) notFound();
    const locale = langParam(p);
    const demo = jamDemoOn();
    const now = demo ? JAM_DEMO_NOW : new Date();
    const [c, data] = await Promise.all([jamCopy(locale), jamPublic(jam.slug, now)]);
    const view: JamPublic = data ?? { jam, published: false, active: 0, cards: [], showScores: false };
    const cards = demo && view.cards.length === 0 ? demoCards() : view.cards;
    const phase = jamPhase(now, jam, view.published);
    const t = serverT(locale);
    const href = (path: string) => localePath(path, locale);
    const full = view.active >= jam.maxEntries;
    const showGrid = gridVisible(phase);

    return (
        <main className="relative min-h-screen bg-background pt-20 sm:pt-32 lg:pt-24">
            <Navbar />
            <div className="container mx-auto max-w-6xl px-4 py-6 lg:px-8">
                <a href={href(`/events/${jam.eventSlug}`)} className="mb-3 inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-color_text_sec hover:text-color_text">
                    <span aria-hidden="true" className="rtl:rotate-180">‹</span> {c.backEvent}
                </a>
                <Hero c={c} phase={phase} full={full} left={Math.max(0, jam.maxEntries - view.active)} max={jam.maxEntries} href={href} />

                {showGrid ? (
                    <>
                        <Grid c={c} cards={cards} day={vnDayOf(now)} showScores={view.showScores} locale={locale} t={t} />
                        <details className={`${BOX} mt-8`}>
                            <summary className="flex min-h-11 cursor-pointer items-center text-lg font-bold text-color_text">{c.rulesFold}</summary>
                            <div className="mt-4 grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
                                <Rules c={c} href={href} />
                                <Schedule c={c} />
                            </div>
                        </details>
                    </>
                ) : (
                    <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start">
                        <div className="grid min-w-0 gap-6">
                            <Rules c={c} href={href} />
                        </div>
                        <aside className="grid gap-6 lg:sticky lg:top-24">
                            <Schedule c={c} />
                            <p className={`${BOX} text-[15px] leading-relaxed text-color_text`}>{c.badge}</p>
                        </aside>
                    </div>
                )}
            </div>
            <div className="mt-16">
                <Footer />
            </div>
        </main>
    );
}

function Hero({ c, phase, full, left, max, href }: { c: JamCopy; phase: JamPhase; full: boolean; left: number; max: number; href: (p: string) => string }) {
    const taking = phase === 'open' || phase === 'soon';
    return (
        <header className="relative overflow-hidden rounded-xl bg-gradient-to-br from-red-700 via-red-800 to-amber-700 text-white shadow-lg">
            <div aria-hidden="true" className="pointer-events-none absolute -end-6 -top-8 select-none text-[9rem] leading-none opacity-25 sm:text-[12rem]">
                🌸
            </div>
            <div className="relative grid gap-5 p-6 sm:p-8 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
                <div className="max-w-2xl">
                    <p className="text-sm font-semibold uppercase tracking-widest text-amber-200">
                        {c.kicker} · {c.phase[phase]}
                    </p>
                    <h1 className="mt-2 text-3xl font-extrabold tracking-tight drop-shadow sm:text-5xl">{c.title}</h1>
                    <p className="mt-3 text-[15px] leading-relaxed text-amber-50 sm:text-base">{c.lead}</p>
                    <p className="mt-4 inline-flex flex-wrap items-baseline gap-x-2 rounded-lg bg-black/25 px-3 py-2 text-amber-50">
                        <span className="text-sm font-semibold uppercase tracking-wide text-amber-200">{c.themeLabel}</span>
                        <span className="text-lg font-bold text-white">“{c.theme}”</span>
                    </p>
                    <p className="mt-2 max-w-xl text-sm text-amber-100">{c.themeIdeas}</p>
                </div>
                {taking ? (
                    <div className="grid gap-2 lg:w-72">
                        {full ? (
                            <p className="rounded-lg bg-black/30 px-4 py-3 text-[15px] font-semibold">{fill(c.full, { max })}</p>
                        ) : (
                            <>
                                <a href={href('/studio/submit?jam=lunar-new-year-2027')} className={AMBER}>
                                    {c.submit}
                                </a>
                                <a href={href('/studio/submit?tab=update')} className="inline-flex min-h-11 items-center justify-center rounded-lg border border-white/40 px-4 text-sm font-semibold text-white hover:bg-white/10">
                                    {c.update}
                                </a>
                                <p className="text-xs leading-snug text-amber-100">
                                    {phase === 'open' ? `${fill(c.places, { left, max })} · ` : ''}
                                    {c.submitHint}
                                </p>
                            </>
                        )}
                    </div>
                ) : null}
            </div>
        </header>
    );
}

function Schedule({ c }: { c: JamCopy }) {
    return (
        <section aria-labelledby="jam-schedule" className={BOX}>
            <h2 id="jam-schedule" className={H2}>
                {c.scheduleTitle}
            </h2>
            <ol className="mt-3 grid gap-3">
                {c.schedule.map((row) => (
                    <li key={row.when} className="grid gap-0.5 border-s-2 border-red-600 ps-3">
                        <span className="text-sm font-bold text-color_text">{row.when}</span>
                        <span className="text-sm leading-snug text-color_text_sec">{row.what}</span>
                    </li>
                ))}
            </ol>
        </section>
    );
}

function List({ items }: { items: readonly string[] }) {
    return (
        <ul className="mt-3 grid list-disc gap-2 ps-5 text-[15px] leading-relaxed text-color_text marker:text-red-600">
            {items.map((x) => (
                <li key={x}>{x}</li>
            ))}
        </ul>
    );
}

function Rules({ c, href }: { c: JamCopy; href: (p: string) => string }) {
    return (
        <>
            <section aria-labelledby="jam-who" className={BOX}>
                <h2 id="jam-who" className={H2}>
                    {c.whoTitle}
                </h2>
                <List items={c.who} />
            </section>
            <section aria-labelledby="jam-banned" className={`${BOX} border-red-300 dark:border-red-900`}>
                <h2 id="jam-banned" className={H2}>
                    <span aria-hidden="true">✕ </span>
                    {c.bannedTitle}
                </h2>
                <List items={c.banned} />
                <p className="mt-3 text-sm text-color_text_sec">
                    {c.rulesNote}{' '}
                    <a href={href('/studio/rules')} className="font-semibold underline">
                        {c.rulesLink}
                    </a>
                </p>
            </section>
            <div className="grid gap-6 md:grid-cols-2">
                <section aria-labelledby="jam-prizes" className={BOX}>
                    <h2 id="jam-prizes" className={H2}>
                        {c.prizesTitle}
                    </h2>
                    <p className="mt-2 text-sm font-semibold text-color_text">{c.prizesLead}</p>
                    <dl className="mt-3 grid gap-3">
                        {c.prizes.map((p) => (
                            <div key={p.name}>
                                <dt className="font-bold text-color_text">{p.name}</dt>
                                <dd className="text-sm leading-relaxed text-color_text_sec">{p.what}</dd>
                            </div>
                        ))}
                    </dl>
                </section>
                <section aria-labelledby="jam-score" className={BOX}>
                    <h2 id="jam-score" className={H2}>
                        {c.scoreTitle}
                    </h2>
                    <List items={c.score} />
                    <p className="mt-3 text-sm font-semibold text-color_text_sec">{c.judges}</p>
                </section>
            </div>
        </>
    );
}

function Grid({ c, cards, day, showScores, locale, t }: { c: JamCopy; cards: JamCard[]; day: string; showScores: boolean; locale: LocaleCode; t: ReturnType<typeof serverT> }) {
    // Results day: by score (ranked first); before it, a new random order every day.
    const ordered = showScores
        ? [...cards].sort((a, b) => Number(b.ranked) - Number(a.ranked) || (b.finalScore ?? -1) - (a.finalScore ?? -1) || a.title.localeCompare(b.title, 'vi'))
        : dailyOrder(cards, day);
    const genres = [...new Set(ordered.map((g) => g.category))].map((id) => ({ id, name: t(`play.category.${id}` as TranslationKey) || id }));
    const nf = new Intl.NumberFormat(locale);
    return (
        <section aria-labelledby="jam-grid-title" className="mt-8">
            <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                    <h2 id="jam-grid-title" className="text-2xl font-bold text-color_text">
                        {c.gridTitle}
                    </h2>
                    <p className="mt-1 text-sm text-color_text_sec">{showScores ? '' : c.gridLead}</p>
                </div>
                {!showScores ? <p className="text-sm font-semibold text-color_text_sec">{c.scoresHidden}</p> : null}
            </div>
            <div className="mt-4">
                <JamFilter label={c.filterLabel} all={c.filterAll} genres={genres} grid="jam-grid" />
            </div>
            {ordered.length === 0 ? (
                <p className={`${BOX} mt-4 text-color_text`}>{c.empty}</p>
            ) : (
                <ul id="jam-grid" className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 xl:grid-cols-5">
                    {ordered.map((g, i) => (
                        <li key={g.id} data-category={g.category}>
                            <a
                                href={localePath(playHref(g.gameSlug, g.title), locale)}
                                className="group flex h-full flex-col overflow-hidden rounded-xl border border-border_detail bg-color_sec transition-colors hover:bg-color_hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_accent"
                            >
                                <span className="relative block aspect-[4/3] overflow-hidden bg-color_main">
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    <img
                                        src={cardImageUrl(g.image, 320)}
                                        alt=""
                                        width={320}
                                        height={240}
                                        decoding="async"
                                        loading={i < 4 ? 'eager' : 'lazy'}
                                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105 motion-reduce:transition-none"
                                    />
                                    {showScores && g.finalScore !== null ? (
                                        <span className="absolute start-2 top-2 rounded-full bg-amber-300 px-2 py-0.5 text-xs font-bold text-stone-900">{fill(c.finalScore, { score: nf.format(g.finalScore) })}</span>
                                    ) : null}
                                </span>
                                <span className="flex flex-1 flex-col gap-1 p-3">
                                    <span className="line-clamp-2 font-bold leading-snug text-color_text">{g.title}</span>
                                    <span className="truncate text-xs text-color_text_sec">{fill(c.by, { studio: g.studio })}</span>
                                    <span className="mt-auto flex flex-wrap gap-x-2 pt-1 text-xs font-semibold text-color_text_sec">
                                        <span>{fill(c.players, { n: nf.format(g.players) })}</span>
                                        {g.avgPlayMs > 0 ? <span>· {fill(c.avgTime, { n: minutesOf(g.avgPlayMs) })}</span> : null}
                                    </span>
                                </span>
                            </a>
                        </li>
                    ))}
                </ul>
            )}
            <p className="mt-4 text-sm text-color_text_sec">{c.badge}</p>
        </section>
    );
}
