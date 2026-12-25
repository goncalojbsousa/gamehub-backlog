'use client';

import Link from '@/src/components/locale-link';
import { GameCover } from '@/src/components/play/game-cover';
import { useLanguage } from '@/src/context/languageContext';
import { cardImageUrl, gameTitle } from '@/src/data/playcombo';
import { playPath } from '@/src/data/play-path';
import type { usePlayedGames } from './use-played';

export function PlayedGames({ games, error, retry }: ReturnType<typeof usePlayedGames>) {
    const { t, locale } = useLanguage();
    const date = (iso: string) => new Date(iso).toLocaleDateString(locale, { day: '2-digit', month: '2-digit', year: 'numeric' });
    return (
        <div data-testid="played-games">
            <p className="mb-3 text-sm text-color_text_sec">🔒 {t('played.private')}</p>
            {error ? (
                <div role="alert" className="rounded-lg border border-border_detail bg-color_sec p-4 text-sm text-color_text">
                    <p>{t('played.error')} ({error})</p>
                    <button type="button" onClick={retry} className="mt-2 min-h-11 rounded-lg border border-border_detail px-4 font-semibold hover:bg-color_hover">
                        {t('played.retry')}
                    </button>
                </div>
            ) : games === null ? (
                <div aria-hidden className="h-40 rounded-xl border border-border_detail bg-color_sec motion-safe:animate-pulse" />
            ) : games.length === 0 ? (
                <p className="rounded-lg border border-border_detail bg-color_sec p-4 text-sm text-color_text">{t('played.empty')}</p>
            ) : (
                <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
                    {games.map((g) => {
                        const title = gameTitle(g, t);
                        return (
                            <li key={g.slug}>
                                <Link href={playPath(g.slug)} prefetch={false} className="block h-full overflow-hidden rounded-xl border border-border_detail bg-color_sec hover:bg-color_hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-color_accent">
                                    <GameCover title={title} src={cardImageUrl(g.image, 320)} loading="lazy" decoding="async" width={320} height={240} className="aspect-[4/3] w-full object-cover" />
                                    <span className="block p-2">
                                        <span className="block truncate text-sm font-semibold text-color_text">{title}</span>
                                        <span className="block text-xs text-color_text_sec">{t('played.rounds').replace('{n}', g.rounds.toLocaleString(locale))}</span>
                                        <span className="block text-xs text-color_text_sec">{t('played.last').replace('{date}', date(g.lastPlayedAt))}</span>
                                    </span>
                                </Link>
                            </li>
                        );
                    })}
                </ul>
            )}
        </div>
    );
}
