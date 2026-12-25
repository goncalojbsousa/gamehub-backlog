'use client';

/**
 * The Chip card at the head of a game list (docs/nghiep-vu/79-the-chip-va-top-10-nha-minh.md): the
 * player's level, the Journey stage they are on and the one thing Chip asks today. The same numbers
 * as the level page, /journey and "Chip nhờ"; none of its own. No balance, no currency, no clock.
 * Its box has one height from the first paint (ChipSideFrame), so the games below never move.
 */

import Link from '@/src/components/locale-link';
import { useEffect, useState } from 'react';
import { localePath } from '@/src/lib/i18n/locale-path';
import { useLanguage } from '@/src/context/languageContext';
import { useOptionalPlayer } from '@/src/context/playerContext';
import { goalRatio, useDaily } from '@/src/components/daily/use-daily';
import { fetchMyShip } from '@/src/components/journey/hub/my-ship';
import { stageId, type JourneyPayload } from '@/src/components/journey/hub/model';
import { StageDisc } from '@/src/components/journey/hub/stage-disc';
import { STAGE_COUNT } from '@/src/lib/journey/stages';
import { levelProgress, levelTitleKey } from '@/src/lib/gamification/rules';
import { gameTitle } from '@/src/data/playcombo';
import { playPath } from '@/src/data/play-path';
import type { TranslationKey } from '@/src/constants/translations';
import { ChipSideFrame } from './chip-side-frame';
import { useChipAskCopy } from './copy';

const FOCUS = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-color_accent';

export function ChipSideCard() {
    const { t, locale } = useLanguage();
    const c = useChipAskCopy();
    const player = useOptionalPlayer();
    const identity = player?.identity ?? null;
    const { data, failed } = useDaily();
    const [ship, setShip] = useState<JourneyPayload | null>(null);
    useEffect(() => {
        if (!identity) return;
        let live = true;
        void fetchMyShip(identity).then((j) => live && setShip(j));
        return () => {
            live = false;
        };
    }, [identity]);

    const lp = levelProgress(player?.progress?.totalXp ?? 0);
    // A new player is on the first stage: Earth.
    const stage = ship ? ship.current : 1;
    const stageName = stage === null ? t('j3.hub.seasonDone') : `${t(`j3.stage.${stageId(stage)}` as TranslationKey)} · ${stage}/${STAGE_COUNT}`;
    const challenge = data?.challenge ?? null;
    const game = data?.game ?? null;
    const done = Boolean(data?.progress?.done);
    const percent = data ? Math.floor(goalRatio(data) * 100) : 0;
    const button = `inline-flex min-h-11 shrink-0 items-center justify-center rounded-xl bg-color_accent px-4 text-sm font-bold text-white focus-visible:outline-offset-2 dark:text-background ${FOCUS}`;

    return (
        <ChipSideFrame>
            <div className="flex items-center gap-1">
                {/* eslint-disable-next-line @next/next/no-img-element -- a small SVG */}
                <img src={`/brand/chip-fox/${done ? 'chip-cheer' : 'chip-wave'}.svg`} alt="" width={44} height={44} decoding="async" className="h-11 w-11 shrink-0" />
                <Link href="/gamification" data-testid="side-level" className={`flex min-h-11 min-w-0 flex-auto items-center rounded-lg px-1 text-[13px] font-bold sm:px-2 sm:text-sm text-color_text hover:bg-color_hover ${FOCUS}`}>
                    <span className="truncate">{t('level.pair', { level: lp.level, title: t(levelTitleKey(lp.level)) })}</span>
                </Link>
                <Link href="/journey" data-testid="side-stage" className={`flex min-h-11 min-w-0 flex-auto items-center gap-1.5 rounded-lg px-1 text-[13px] text-color_text hover:bg-color_hover sm:px-2 sm:text-sm ${FOCUS}`}>
                    <StageDisc id={stage === null ? 'sun' : stageId(stage)} className="h-6 w-6" />
                    <span className="truncate">{stageName}</span>
                </Link>
            </div>
            <div className="flex min-h-14 items-center gap-3 border-t border-border_detail pt-2">
                {challenge && game ? (
                    <>
                        <div className="min-w-0 flex-1" data-testid="side-ask">
                            <p className="truncate text-xs text-color_text_sec">
                                {c.ask.title} · {c.ask.today}
                            </p>
                            <p className="line-clamp-2 text-sm font-semibold leading-snug text-color_text">
                                {done ? c.ask.done : t(`daily.goal.${challenge.goal}` as TranslationKey, { target: challenge.target, game: gameTitle(game, t) })}
                            </p>
                            {percent > 0 && !done ? (
                                <span aria-hidden="true" className="mt-1 block h-1.5 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-700">
                                    <span className="block h-full rounded-full bg-color_accent" style={{ width: `${percent}%` }} />
                                </span>
                            ) : null}
                        </div>
                        <Link href={`${playPath(game.id)}?daily=1`} onClick={() => void player?.record({ kind: 'track', name: 'daily_start', props: { gameSlug: game.id, where: 'games' } })} className={button}>
                            {t('daily.play')}
                        </Link>
                    </>
                ) : data || failed ? (
                    // No challenge today, or no answer: still a way into a game. A plain <a>: a new game on each visit, no prefetch.
                    // eslint-disable-next-line @next/next/no-html-link-for-pages -- see above
                    <a href={localePath('/play/random', locale)} className={button}>
                        <span aria-hidden="true">🎲 </span>
                        {t('play.random')}
                    </a>
                ) : null}
            </div>
        </ChipSideFrame>
    );
}
