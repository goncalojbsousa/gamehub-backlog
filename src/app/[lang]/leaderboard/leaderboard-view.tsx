'use client';

/**
 * /leaderboard: every game with real scores, today's top 3 each. Laid out like the
 * Poki / CrazyGames grids (18/12/2026, owner): the picture is the button, no "play"
 * buttons. The busiest game today gets the big tile; games nobody has scored in yet
 * close the page as small tiles, "1st place is open". Friends and family come first
 * on each game's own board (the play page); this page points there.
 */

import Link from '@/src/components/locale-link';
import { useLanguage } from '@/src/context/languageContext';
import { cardImageUrl, gameTitle } from '@/src/data/playcombo';
import { warmGame } from '@/src/lib/perf/warm';
import { EmptyNext } from '@/src/components/ui/empty-next';
import type { OverviewGame } from '@/src/lib/leaderboard/rules';

const MEDAL = ['🥇', '🥈', '🥉'];

/** The whole tile opens the game; the game's host is warmed on the first sign of interest. */
function warm(g: OverviewGame) {
    return { onPointerEnter: () => warmGame(g.url), onFocusCapture: () => warmGame(g.url), onTouchStart: () => warmGame(g.url) };
}

export function LeaderboardView({ games }: { games: OverviewGame[] }) {
    const { t, locale } = useLanguage();
    const fmt = (n: number) => n.toLocaleString(locale);
    // With scores today first (the server sorts by players), then the open ones.
    const hot = games.filter((g) => g.total > 0 && g.top.length > 0);
    const open = games.filter((g) => !(g.total > 0 && g.top.length > 0));
    return (
        <div className="mx-auto w-full max-w-[1680px] px-4 py-6 lg:px-6 2xl:px-8">
            <div className="flex flex-wrap items-end justify-between gap-3">
                <div className="min-w-0">
                    <h1 className="text-3xl font-bold text-color_text lg:text-4xl">🏆 {t('lb.page.title')}</h1>
                    <p className="mt-1 text-sm text-color_text_sec">{t('lb.page.sub')}</p>
                    <p className="mt-1 text-xs text-color_text_sec">{t('lb.page.legend')}</p>
                </div>
                <p className="text-xs text-color_text_sec">{t('lb.rules')}</p>
            </div>

            {/* Game9K: friends and family before strangers. */}
            <div className="mt-4 flex flex-col gap-3 rounded-lg border border-border_detail bg-color_sec p-4 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-sm text-color_text">👥 {t('lb.page.groupCard')}</p>
                <Link
                    href="/friends"
                    className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-full bg-color_reverse px-4 text-sm font-semibold text-color_main hover:opacity-90"
                >
                    {t('lb.page.groupCta')}
                </Link>
            </div>

            {games.length === 0 ? (
                <EmptyNext text={t('lb.page.empty')} />
            ) : (
                <>
                    {hot.length > 0 ? (
                        <section aria-labelledby="lb-hot" className="mt-6">
                            <h2 id="lb-hot" className="text-lg font-bold text-color_text">
                                🔥 {t('lb.page.hot')}
                            </h2>
                            <ul className="mt-3 grid grid-flow-dense grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6">
                                {hot.map((g, i) => {
                                    const big = i === 0 && hot.length > 2;
                                    return (
                                        <li key={g.id} data-testid="lb-game" className={`min-w-0 ${big ? 'col-span-2 sm:row-span-2' : ''}`}>
                                            <Link
                                                href={g.href}
                                                {...warm(g)}
                                                className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border_detail bg-color_sec shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_accent motion-reduce:transition-none motion-reduce:hover:translate-y-0"
                                            >
                                                <span className={`relative block w-full overflow-hidden bg-zinc-800 ${big ? 'aspect-[16/10] sm:aspect-auto sm:min-h-0 sm:flex-1' : 'aspect-[16/10]'}`}>
                                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                                    <img
                                                        src={cardImageUrl(g.image, big ? 640 : 320)}
                                                        alt=""
                                                        loading={i < 6 ? 'eager' : 'lazy'}
                                                        decoding="async"
                                                        className="absolute inset-0 h-full w-full object-cover transition duration-300 group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                                                    />
                                                    <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent px-2.5 pb-2 pt-8">
                                                        <span className={`block truncate font-bold text-white ${big ? 'text-lg sm:text-2xl' : 'text-sm'}`}>{gameTitle(g, t)}</span>
                                                        <span className="mt-0.5 block truncate text-[11px] font-medium text-white/80">👥 {t('lb.page.players', { n: fmt(g.total) })}</span>
                                                        {g.order === 'ASC' ? <span className="block truncate text-[11px] font-medium text-amber-300">⬇ {t('lb.page.lowerBetter')}</span> : null}
                                                    </span>
                                                    {i === 0 ? (
                                                        <span className="absolute left-2 top-2 rounded-full bg-amber-400 px-2 py-0.5 text-[11px] font-bold text-zinc-900 shadow">
                                                            🏆 {t('lb.page.leader')}
                                                        </span>
                                                    ) : null}
                                                </span>
                                                <ol className={`space-y-0.5 px-2.5 py-2 ${big ? 'sm:py-3' : ''}`}>
                                                    {g.top.map((r) => {
                                                        const who = r.name ?? t('lb.anon', { tag: r.tag ?? '' });
                                                        const low = g.order === 'ASC';
                                                        const said = t(low ? 'lb.page.rowLow' : 'lb.page.row', { rank: r.rank, name: who, n: fmt(r.score) });
                                                        return (
                                                            <li
                                                                key={r.pos}
                                                                title={said}
                                                                className={`flex items-center gap-1.5 ${big ? 'text-sm' : 'text-xs'}`}
                                                            >
                                                                <span className="sr-only">{said}</span>
                                                                <span aria-hidden="true" className="w-5 shrink-0 text-center">
                                                                    {r.rank <= 3 ? MEDAL[r.rank - 1] : r.rank}
                                                                </span>
                                                                <span aria-hidden="true" className="min-w-0 flex-1 truncate text-color_text">
                                                                    {who}
                                                                </span>
                                                                <span aria-hidden="true" className="shrink-0 font-semibold tabular-nums text-color_text">
                                                                    {low ? fmt(r.score) : t('lb.page.points', { n: fmt(r.score) })}
                                                                </span>
                                                            </li>
                                                        );
                                                    })}
                                                </ol>
                                            </Link>
                                        </li>
                                    );
                                })}
                            </ul>
                        </section>
                    ) : null}

                    {open.length > 0 ? (
                        <section aria-labelledby="lb-open" className="mt-8">
                            <h2 id="lb-open" className="text-lg font-bold text-color_text">
                                ✨ {t('lb.page.open')}
                            </h2>
                            <ul className="mt-3 grid grid-cols-3 gap-2.5 sm:grid-cols-4 lg:grid-cols-6 xl:grid-cols-7 2xl:grid-cols-8">
                                {open.map((g) => (
                                    <li key={g.id} data-testid="lb-game" className="min-w-0">
                                        <Link
                                            href={g.href}
                                            {...warm(g)}
                                            className="group relative block aspect-square overflow-hidden rounded-xl bg-zinc-800 shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_accent motion-reduce:transition-none motion-reduce:hover:translate-y-0"
                                        >
                                            {/* eslint-disable-next-line @next/next/no-img-element */}
                                            <img
                                                src={cardImageUrl(g.image, 240)}
                                                alt=""
                                                loading="lazy"
                                                decoding="async"
                                                className="absolute inset-0 h-full w-full object-cover transition duration-300 group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                                            />
                                            <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 to-transparent px-2 pb-1.5 pt-6">
                                                <span className="block truncate text-xs font-bold text-white">{gameTitle(g, t)}</span>
                                                <span className="block truncate text-[10px] text-amber-300">🥇 {t('lb.page.free')}</span>
                                            </span>
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </section>
                    ) : null}
                </>
            )}
        </div>
    );
}
