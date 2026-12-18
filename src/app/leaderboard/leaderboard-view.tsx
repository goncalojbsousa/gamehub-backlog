'use client';

/**
 * /leaderboard: every game with real scores, today's top 3 each, one tap to
 * play. Many columns on laptops, one on phones. Friends and family come first
 * on each game's own board (the play page); this page points there.
 */

import Link from 'next/link';
import { useLanguage } from '@/src/context/languageContext';
import { cardImageUrl } from '@/src/data/playcombo';
import { warmGame } from '@/src/lib/perf/warm';
import { EmptyNext } from '@/src/components/ui/empty-next';
import type { OverviewGame } from '@/src/lib/leaderboard/rules';

const MEDAL = ['🥇', '🥈', '🥉'];

export function LeaderboardView({ games }: { games: OverviewGame[] }) {
    const { t, locale } = useLanguage();
    const fmt = (n: number) => n.toLocaleString(locale);
    return (
        <div className="mx-auto w-full max-w-[1680px] px-4 py-6 lg:px-6 2xl:px-8">
            <div className="flex flex-wrap items-end justify-between gap-3">
                <div className="min-w-0">
                    <h1 className="text-3xl font-bold text-color_text lg:text-4xl">🏆 {t('lb.page.title')}</h1>
                    <p className="mt-1 text-sm text-color_text_sec">{t('lb.page.sub')}</p>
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
                <ul className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
                    {games.map((g) => (
                        <li key={g.id} data-testid="lb-game" className="flex min-w-0 flex-col rounded-lg border border-border_detail bg-color_sec p-3">
                            <Link
                                href={g.href}
                                onPointerEnter={() => warmGame(g.url)}
                                onFocusCapture={() => warmGame(g.url)}
                                onTouchStart={() => warmGame(g.url)}
                                className="flex min-h-11 items-center gap-3 rounded-lg hover:bg-color_hover"
                            >
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img src={cardImageUrl(g.image, 120)} alt="" width={56} height={56} loading="lazy" decoding="async" className="h-14 w-14 shrink-0 rounded-lg object-cover" />
                                <span className="min-w-0 flex-1">
                                    <span className="block truncate font-semibold text-color_text">{g.title}</span>
                                    <span className="block text-xs text-color_text_sec">{g.total > 0 ? t('lb.page.players', { n: fmt(g.total) }) : t('lb.page.nobody')}</span>
                                </span>
                            </Link>
                            {g.top.length > 0 ? (
                                <ol className="mt-2 flex-1 space-y-0.5">
                                    {g.top.map((r) => (
                                        <li key={r.pos} className="flex min-h-8 items-center gap-2 px-1 text-sm">
                                            <span className="w-6 shrink-0 text-center">{r.rank <= 3 ? MEDAL[r.rank - 1] : r.rank}</span>
                                            <span className="min-w-0 flex-1 truncate text-color_text">{r.name ?? t('lb.anon', { tag: r.tag ?? '' })}</span>
                                            <span className="shrink-0 font-semibold tabular-nums text-color_text">{fmt(r.score)}</span>
                                        </li>
                                    ))}
                                </ol>
                            ) : (
                                <p className="mt-2 flex-1 px-1 text-sm text-color_text_sec">{t('lb.page.beFirst')}</p>
                            )}
                            <Link
                                href={g.href}
                                onPointerEnter={() => warmGame(g.url)}
                                className="mt-3 inline-flex min-h-11 items-center justify-center rounded-full bg-color_accent px-4 text-sm font-semibold text-white hover:opacity-90 dark:text-background"
                            >
                                ▶ {t('lb.page.play')}
                            </Link>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}
