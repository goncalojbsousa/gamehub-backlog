'use client';

/**
 * S12 · one slim row under a Game9K game: level and XP, this game's record,
 * "Thách bạn", and for a guest the way to keep it all. It sits below the
 * frame, never over it (tester report 17/12/2026: none of this was visible
 * next to the game, only after a round).
 */

import Link from '@/src/components/locale-link';
import { ClipControls } from '@/src/components/play/clip-controls';
import { useEffect, useState } from 'react';
import { useLanguage } from '@/src/context/languageContext';
import { useOptionalPlayer } from '@/src/context/playerContext';
import { readGameStat } from '@/src/lib/player/record';
import { levelTitleKey } from '@/src/lib/gamification/rules';
import { shownBest } from '@/src/components/play/play-extras';

interface OwnGameStripProps {
    gameSlug: string;
    /** Changes after every round, so the record is read again. */
    roundKey: number;
    lowerIsBetter: boolean;
    onChallenge: (best: number) => void;
    signInHref: string;
}

export function OwnGameStrip({ gameSlug, roundKey, lowerIsBetter, onChallenge, signInHref }: OwnGameStripProps) {
    const { t, locale } = useLanguage();
    const player = useOptionalPlayer();
    const playerId = player?.identity?.playerId ?? null;
    const [best, setBest] = useState<number | null>(null);

    useEffect(() => {
        if (!playerId) return;
        let live = true;
        readGameStat(playerId, gameSlug)
            .then((stat) => live && setBest(shownBest(stat?.bestScore ?? null, lowerIsBetter)))
            .catch(() => undefined);
        return () => {
            live = false;
        };
    }, [playerId, gameSlug, roundKey, lowerIsBetter]);

    const progress = player?.progress ?? null;
    const guest = player?.identity?.kind !== 'account';
    const shown = (n: number) => (lowerIsBetter ? `${Math.floor(n / 60)}:${String(n % 60).padStart(2, '0')}` : n.toLocaleString(locale));
    const chip = 'inline-flex min-h-9 items-center gap-1.5 rounded-full border border-border_detail px-3 text-color_text';

    return (
        <div data-testid="own-game-strip" className="mt-2 flex flex-wrap items-center gap-2 rounded-xl bg-color_sec px-2 py-2 text-sm">
            {progress ? (
                <span className={chip}>
                    <span aria-hidden>⭐</span>
                    {t('s12.strip.level', { level: progress.level, title: t(levelTitleKey(progress.level)), xp: progress.totalXp.toLocaleString(locale) })}
                </span>
            ) : null}
            <span className={chip}>
                <span aria-hidden>🏆</span>
                {best !== null ? t('s12.strip.best', { score: shown(best) }) : t('s12.strip.noBest')}
            </span>
            {best !== null ? (
                <button
                    type="button"
                    onClick={() => onChallenge(best)}
                    className="inline-flex min-h-9 items-center gap-1.5 rounded-full bg-color_reverse_sec px-3 font-semibold text-color_main hover:bg-color_reverse focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_text"
                >
                    <span aria-hidden>⚔️</span>
                    {t('result.challenge')}
                </button>
            ) : null}
            <ClipControls />
            {guest ? (
                <Link
                    href={signInHref}
                    className="ml-auto inline-flex min-h-9 items-center px-2 text-color_text_sec underline underline-offset-4 hover:text-color_text"
                >
                    {t('s12.strip.signIn')}
                </Link>
            ) : null}
        </div>
    );
}
