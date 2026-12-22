import { GameCover } from '@/src/components/play/game-cover';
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
import { findSeasonalEvent } from '@/src/lib/events/seasonal';
import { dayAfter, daysCounted, jamDate, jamMoment, jamRange } from '@/src/lib/jams/dates';
import { AWARD_KEYS, JAMS, awardOrder, dailyOrder, findJam, gridVisible, jamPhase, minutesOf, vnDayOf, type JamPhase, type JamRules } from '@/src/lib/jams/rules';
import { jamResults, type JamResults } from '@/src/lib/jams/awards';
import { jamPublic, type JamCard, type JamPublic } from '@/src/lib/jams/server';
import { demoCards, jamDemoOn, jamNow } from '@/src/lib/jams/demo';
import { jamCopy, type JamCopy, type JamOwnCopy } from './copy';
import { JamFilter } from './jam-filter';
import { JamVotePanel } from './vote-panel';

/**
 * Docs 70, 73 · /jams/<slug>: a game jam for studios (Christmas 2026, Tết 2027), drawn on the server.
 * Before the play window: what the jam is, the schedule, the rules (with the season's own don'ts), the
 * studio button and the starter kit. From its first play day: the grid of games that passed QA, shuffled by day, filtered by genre, with players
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
    'christmas-2026': { title: 'seo.jam.christmas2026.title', description: 'seo.jam.christmas2026.description' },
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
    const now = jamNow();
    const [c, data] = await Promise.all([jamCopy(locale), jamPublic(jam.slug, now)]);
    const view: JamPublic = data ?? { jam, published: false, active: 0, cards: [], showScores: false, judges: [] };
    const cards = demo && view.cards.length === 0 ? demoCards(jam.slug) : view.cards;
    // The demo's results are published on their day.
    const published = view.published || (demo && vnDayOf(now) >= jam.resultsOn);
    const showScores = view.showScores || (published && demo);
    const results = showScores ? await jamResults(jam.slug, now) : null;
    const phase = jamPhase(now, jam, published);
    const t = serverT(locale);
    const href = (path: string) => localePath(path, locale);
    const full = view.active >= jam.maxEntries;
    const showGrid = gridVisible(phase);
    const own = c.jams[jam.slug as keyof JamCopy['jams']];
    const event = findSeasonalEvent(jam.eventSlug);
    const both = JAMS.map((j) => c.jams[j.slug as keyof JamCopy['jams']].title).join(', ');
    const rules = <Rules c={c} own={own} both={both} href={href} />;
    const schedule = <Schedule c={c} jam={jam} locale={locale} />;

    return (
        <main className="relative min-h-screen bg-background pt-20 sm:pt-32 lg:pt-24">
            <Navbar />
            <div className="container mx-auto max-w-6xl px-4 py-6 lg:px-8">
                <a href={href(`/events/${jam.eventSlug}`)} className="mb-3 inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-color_text_sec hover:text-color_text">
                    <span aria-hidden="true" className="rtl:rotate-180">‹</span> {own.backEvent}
                </a>
                <Hero
                    c={c}
                    own={own}
                    jam={jam}
                    look={event?.theme.header ?? 'bg-gradient-to-br from-emerald-800 via-emerald-900 to-red-900'}
                    phase={phase}
                    phaseText={fill(c.phase[phase], { date: phaseDate(jam, phase, locale) })}
                    full={full}
                    left={Math.max(0, jam.maxEntries - view.active)}
                    href={href}
                />

                {showGrid ? (
                    <>
                        <Grid c={c} jam={jam} cards={cards} day={vnDayOf(now)} showScores={showScores} results={results} locale={locale} t={t} />
                        {/* Under the games: they come first, and only a finished one can be voted for. */}
                        {phase === 'play' && cards.length ? <JamVotePanel slug={jam.slug} words={c.vote} games={cards.map((g) => ({ id: g.id, title: g.title }))} signIn={t('nav.signIn')} /> : null}
                        <details className={`${BOX} mt-8`}>
                            <summary className="flex min-h-11 cursor-pointer items-center text-lg font-bold text-color_text">{c.rulesFold}</summary>
                            <div className="mt-4 grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
                                <div className="grid min-w-0 gap-6">{rules}</div>
                                <div className="grid content-start gap-6">
                                    {schedule}
                                    <ScoreBox c={c} judges={view.judges} />
                                </div>
                            </div>
                        </details>
                    </>
                ) : (
                    <div className="mt-6 flex flex-col gap-6 lg:grid lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start">
                        {/* On the phone: schedule, starter kit, rules, then scoring. On a laptop the aside is the side column. */}
                        <div className="order-2 grid min-w-0 gap-6 lg:order-none">{rules}</div>
                        <aside className="contents lg:grid lg:gap-6">
                            {schedule}
                            {phase === 'soon' || phase === 'open' ? <StarterKit c={c} href={href} /> : null}
                            <div className="order-3 lg:order-none">
                                <ScoreBox c={c} judges={view.judges} />
                            </div>
                            <p className={`${BOX} order-4 text-[15px] leading-relaxed text-color_text`}>{fill(c.badge, { badge: t(jam.copy.badge) })}</p>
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

/** The date that goes with each phase: what happens next, or when this ends. */
function phaseDate(jam: JamRules, phase: JamPhase, locale: LocaleCode): string {
    if (phase === 'soon') return jamMoment(jam.opensAt, locale, true);
    if (phase === 'open') return jamDate(jam.closesAt, locale);
    if (phase === 'review') return jamDate(jam.playStartsOn, locale);
    if (phase === 'play') return jamDate(jam.playEndsOn, locale);
    return jamDate(jam.resultsOn, locale);
}

interface HeroProps {
    c: JamCopy;
    own: JamOwnCopy;
    jam: JamRules;
    /** The season's gradient, the same as on its event page. */
    look: string;
    phase: JamPhase;
    phaseText: string;
    full: boolean;
    left: number;
    href: (p: string) => string;
}

function Hero({ c, own, jam, look, phase, phaseText, full, left, href }: HeroProps) {
    const max = jam.maxEntries;
    const taking = phase === 'open' || phase === 'soon';
    return (
        <header className={`relative overflow-hidden rounded-xl ${look} text-white shadow-lg`}>
            <div aria-hidden="true" className="pointer-events-none absolute -end-6 -top-8 select-none text-[9rem] leading-none opacity-25 sm:text-[12rem]">
                {jam.emoji}
            </div>
            <div className={`relative grid gap-5 p-6 ${gridVisible(phase) ? '' : 'sm:p-8'} lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end`}>
                <div className={gridVisible(phase) ? 'max-w-4xl' : 'max-w-2xl'}>
                    <p className="text-sm font-semibold uppercase tracking-widest text-amber-200">
                        {c.kicker} · {phaseText}
                    </p>
                    <h1 className="mt-2 text-balance text-3xl font-extrabold tracking-tight drop-shadow sm:text-4xl xl:text-5xl">{own.title}</h1>
                    <p className="mt-3 text-[15px] leading-relaxed text-amber-50 sm:text-base">{own.lead}</p>
                    <p className="mt-4 inline-flex flex-wrap items-baseline gap-x-2 rounded-lg bg-black/25 px-3 py-2 text-amber-50">
                        <span className="text-sm font-semibold uppercase tracking-wide text-amber-200">{c.themeLabel}</span>
                        <span className="text-lg font-bold text-white">“{own.theme}”</span>
                    </p>
                    {gridVisible(phase) ? null : <p className="mt-2 max-w-xl text-sm text-amber-100">{own.themeIdeas}</p>}
                </div>
                {taking ? (
                    <div className="grid gap-2 lg:w-72">
                        {full ? (
                            <p className="rounded-lg bg-black/30 px-4 py-3 text-[15px] font-semibold">{fill(c.full, { max })}</p>
                        ) : (
                            <>
                                <a href={href(`/studio/submit?jam=${jam.slug}`)} className={AMBER}>
                                    {c.submit}
                                </a>
                                <a href={href(`/studio/submit?tab=update&jam=${jam.slug}`)} className="inline-flex min-h-11 items-center justify-center rounded-lg border border-white/40 px-4 py-2 text-balance text-center text-sm font-semibold text-white hover:bg-white/10">
                                    {own.update}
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

function Schedule({ c, jam, locale }: { c: JamCopy; jam: JamRules; locale: LocaleCode }) {
    const judgingStarts = dayAfter(jam.playEndsOn, 1);
    const when = [
        jamMoment(jam.opensAt, locale, true),
        jamRange(jam.opensAt, jam.closesAt, locale),
        jamMoment(jam.closesAt, locale),
        jamRange(dayAfter(jam.closesAt, 1), dayAfter(jam.playStartsOn, -1), locale),
        jamRange(jam.playStartsOn, jam.playEndsOn, locale),
        jamRange(judgingStarts, dayAfter(jam.resultsOn, -1), locale),
        jamDate(jam.resultsOn, locale, true),
    ];
    const values = { days: daysCounted(jam.opensAt, jam.closesAt), fix: jamDate(jam.fixDeadline, locale) };
    return (
        <section aria-labelledby="jam-schedule" className={BOX}>
            <h2 id="jam-schedule" className={H2}>
                {c.scheduleTitle}
            </h2>
            <ol className="mt-3 grid gap-3">
                {c.schedule.map((what, i) => (
                    <li key={what} className="grid gap-0.5 border-s-2 border-red-600 ps-3">
                        <span className="text-sm font-bold text-color_text">{when[i]}</span>
                        <span className="text-sm leading-snug text-color_text_sec">{fill(what, values)}</span>
                    </li>
                ))}
            </ol>
        </section>
    );
}

/** Doc 72 · a small game wired to g9k.js, for studios starting from nothing. */
function StarterKit({ c, href }: { c: JamCopy; href: (p: string) => string }) {
    return (
        <section aria-labelledby="jam-starter" className={BOX}>
            <h2 id="jam-starter" className={H2}>
                {c.starter.title}
            </h2>
            <p className="mt-2 text-[15px] leading-relaxed text-color_text_sec">{c.starter.text}</p>
            <a href={href('/studio/starter-kit')} className={`${SECONDARY} mt-4 w-full`}>
                {c.starter.link}
            </a>
        </section>
    );
}

function ScoreBox({ c, judges }: { c: JamCopy; judges: JamPublic['judges'] }) {
    return (
        <section aria-labelledby="jam-score" className={BOX}>
            <h2 id="jam-score" className={H2}>
                {c.scoreTitle}
            </h2>
            <List items={c.score} />
            <p className="mt-3 text-sm font-semibold text-color_text_sec">{c.judges}</p>
            {judges.length ? (
                <ul className="mt-2 grid gap-2">
                    {judges.map((j) => (
                        <li key={j.name} className="text-sm leading-snug text-color_text_sec">
                            <span className="font-bold text-color_text">{j.name}</span>
                            {j.bio ? ` · ${j.bio}` : ''}
                        </li>
                    ))}
                </ul>
            ) : null}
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

function Rules({ c, own, both, href }: { c: JamCopy; own: JamOwnCopy; both: string; href: (p: string) => string }) {
    return (
        <>
            <section aria-labelledby="jam-who" className={BOX}>
                <h2 id="jam-who" className={H2}>
                    {c.whoTitle}
                </h2>
                <List items={c.who.map((x) => fill(x, { jams: both }))} />
            </section>
            <section aria-labelledby="jam-banned" className={`${BOX} border-red-300 dark:border-red-900`}>
                <h2 id="jam-banned" className={H2}>
                    <span aria-hidden="true">✕ </span>
                    {c.bannedTitle}
                </h2>
                <List items={[...own.banned, ...c.banned]} />
                {own.note ? <p className="mt-4 border-s-2 border-emerald-600 ps-3 text-[15px] leading-relaxed text-color_text">{own.note}</p> : null}
                <p className="mt-3 text-sm text-color_text_sec">
                    {c.rulesNote}{' '}
                    <a href={href('/studio/rules')} className="font-semibold underline">
                        {c.rulesLink}
                    </a>
                </p>
            </section>
            <section aria-labelledby="jam-prizes" className={BOX}>
                <h2 id="jam-prizes" className={H2}>
                    {c.prizesTitle}
                </h2>
                <p className="mt-2 text-sm font-semibold text-color_text">{c.prizesLead}</p>
                <dl className="mt-3 grid gap-x-6 gap-y-4 sm:grid-cols-2">
                    {c.prizes.map((p) => (
                        <div key={p.name} className="last:sm:col-span-2">
                            <dt className="font-bold text-color_text">{p.name}</dt>
                            <dd className="text-sm leading-relaxed text-color_text_sec">{p.what}</dd>
                        </div>
                    ))}
                </dl>
            </section>
        </>
    );
}

function Grid({ c, jam, cards, day, showScores, results, locale, t }: { c: JamCopy; jam: JamRules; cards: JamCard[]; day: string; showScores: boolean; results: JamResults | null; locale: LocaleCode; t: ReturnType<typeof serverT> }) {
    const awardsOf = (id: string) => results?.winners.find((w) => w.entryId === id)?.awards ?? [];
    // Results day: the winners, then by score (ranked first); before it, a new random order every day.
    const ordered = showScores
        ? awardOrder([...cards].sort((a, b) => Number(b.ranked) - Number(a.ranked) || (b.finalScore ?? -1) - (a.finalScore ?? -1) || a.title.localeCompare(b.title, 'vi')), (g) => awardsOf(g.id))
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
                {!showScores ? <p className="text-sm font-semibold text-color_text_sec">{fill(c.scoresHidden, { date: jamDate(jam.resultsOn, locale, true) })}</p> : null}
            </div>
            <div className="mt-4">
                <JamFilter label={c.filterLabel} all={c.filterAll} genres={genres} grid="jam-grid" />
            </div>
            {ordered.length === 0 ? (
                <p className={`${BOX} mt-4 text-color_text`}>{fill(c.empty, { date: jamDate(jam.playStartsOn, locale, true) })}</p>
            ) : (
                <ul id="jam-grid" className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 xl:grid-cols-5">
                    {ordered.map((g, i) => (
                        <li key={g.id} data-category={g.category}>
                            <a
                                href={localePath(playHref(g.gameSlug, g.title), locale)}
                                className="group flex h-full flex-col overflow-hidden rounded-xl border border-border_detail bg-color_sec transition-colors hover:bg-color_hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_accent"
                            >
                                <span className="relative block aspect-[4/3] overflow-hidden bg-color_main">
                                    <GameCover
                                        src={cardImageUrl(g.image, 320)}
                                        title={g.title}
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
                                    {awardsOf(g.id).map((a) => (
                                        <span key={a} className="self-start rounded-full bg-amber-100 px-2 py-0.5 text-xs font-bold text-stone-900 ring-1 ring-amber-400">
                                            <span aria-hidden="true">🏆 </span>
                                            {t(AWARD_KEYS[a])}
                                        </span>
                                    ))}
                                    <span className="line-clamp-2 font-bold leading-snug text-color_text">{g.title}</span>
                                    <span className="truncate text-xs text-color_text_sec">{fill(c.by, { studio: g.studio })}</span>
                                    {g.team.length ? <span className="truncate text-xs text-color_text_sec">{g.team.map((x) => `@${x}`).join(' ')}</span> : null}
                                    <span className="mt-auto flex flex-wrap gap-x-2 pt-1 text-xs font-semibold text-color_text_sec">
                                        <span>{fill(c.players, { n: nf.format(g.players) })}</span>
                                        {g.avgPlayMs > 0 ? <span>· {fill(c.avgTime, { n: minutesOf(g.avgPlayMs) })}</span> : null}
                                        {results ? <span>· {fill(c.voteCount, { n: nf.format(results.votes[g.id] ?? 0) })}</span> : null}
                                    </span>
                                </span>
                            </a>
                        </li>
                    ))}
                </ul>
            )}
            <p className="mt-4 text-sm text-color_text_sec">{fill(c.badge, { badge: t(jam.copy.badge) })}</p>
        </section>
    );
}
