'use client';

import Link from 'next/link';
import { GameCard } from '@/src/components/game-card';
import { Pager } from '@/src/components/pager';
import { useLanguage } from '@/src/context/languageContext';
import { useGameStatusOptimized } from '@/src/hooks/useGameStatusOptimized';
import { targetKey } from '@/src/lib/gameTarget';
import type { TranslationKey } from '@/src/constants/translations';

/** Breadcrumb and title: known before any game is. */
export function PcListHeader({ titleKey }: { titleKey: TranslationKey }) {
    const { t } = useLanguage();
    return (
        <>
            <nav aria-label="breadcrumb" className="mb-3 text-sm text-color_text_sec">
                <Link href="/pc" className="inline-flex min-h-6 items-center hover:underline">
                    {t('pc.title')}
                </Link>
                <span aria-hidden="true"> › </span>
                <span aria-current="page" className="font-medium text-color_text">
                    {t(titleKey)}
                </span>
            </nav>
            <h1 className="text-xl font-bold text-color_text sm:text-2xl lg:text-3xl">{t(titleKey)}</h1>
        </>
    );
}

export function PcListView({ list, games, page, totalPages, total }: { list: string; games: Game[]; page: number; totalPages: number; total: number }) {
    const { t } = useLanguage();
    const { gameStatuses } = useGameStatusOptimized(games.map((game) => game.id));
    return (
        <>
            <p className="mb-4 mt-1 text-sm text-color_text_sec">
                {t('play.gameCount', { count: total })} · {t('pagination.page', { n: page })} / {totalPages}
            </p>
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6">
                {games.map((game) => {
                    const status = gameStatuses[targetKey({ source: 'IGDB', gameId: game.id })];
                    return (
                        <li key={game.id}>
                            <GameCard game={game} userGameStatus={status ? { status } : null} />
                        </li>
                    );
                })}
            </ul>
            <Pager page={page} totalPages={totalPages} href={(n) => `/pc/${list}${n > 1 ? `?page=${n}` : ''}`} label={t('play.browseAll', { count: total })} />
        </>
    );
}
