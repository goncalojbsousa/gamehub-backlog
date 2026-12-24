'use client';

/**
 * "Chip nhờ" (docs/nghiep-vu/75-sua-tram-9kship.md §7): the goals the player already has, as cards
 * with Chip: what to do, why, how far, and "Chơi ngay" straight into a game. Today's challenge
 * (/api/daily) and the next mark of the player's own Journey; no goal is made here
 * (src/lib/chip/asks.ts). Nothing to accept, no clock, nothing lost by leaving it.
 *
 * On the home page it stands where the compact challenge card stood; on /chip and /chip/station it
 * loads after the page. Never on a page where a game is played.
 * Those two pages also carry Chip's torch (lamp-ask.tsx), a small repair done right on the card.
 */

import dynamic from 'next/dynamic';
import { GameCover } from '@/src/components/play/game-cover';
import Link from '@/src/components/locale-link';
import { optional } from '@/src/lib/perf/optional';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { localePath } from '@/src/lib/i18n/locale-path';
import { useLanguage } from '@/src/context/languageContext';
import { useOptionalPlayer } from '@/src/context/playerContext';
import { goalRatio, useDaily } from '@/src/components/daily/use-daily';
import { fetchMyShip } from '@/src/components/journey/hub/my-ship';
import type { JourneyPayload } from '@/src/components/journey/hub/model';
import { cardImageUrl, gameTitle } from '@/src/data/playcombo';
import { playPath } from '@/src/data/play-path';
import { tripAsk } from '@/src/lib/chip/asks';
import { HOME_EXCLUDED } from '@/src/lib/shelves/home-excluded';
import type { TranslationKey } from '@/src/constants/translations';
import { useChipAskCopy, type ChipAskCopy } from './copy';

const LampAsk = dynamic(() => optional(import('./lamp-ask').then((m) => m.LampAsk)), { ssr: false });

const fill = (text: string, values: Record<string, string | number>) => text.replace(/\{(\w+)\}/g, (all, k: string) => (k in values ? String(values[k]) : all));
const BUTTON =
    'inline-flex min-h-11 items-center justify-center rounded-xl bg-color_accent px-5 text-sm font-bold text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_accent dark:text-background';

/** `journey`: pass the ship when the page has it already; left out, the cards ask for it. */
export function AskCards({ where, journey, className = '' }: { where: 'home' | 'chip' | 'station'; journey?: JourneyPayload | null; className?: string }) {
    const c = useChipAskCopy();
    const { t, locale } = useLanguage();
    const player = useOptionalPlayer();
    const identity = player?.identity ?? null;
    const { data: today } = useDaily();
    // Rule A2: a dice game an admin scheduled before the rule stays on /daily, not on the home page.
    const data = where === 'home' && today?.challenge && HOME_EXCLUDED.has(today.challenge.gameSlug) ? null : today;
    const [mine, setMine] = useState<JourneyPayload | null>(null);
    const given = journey !== undefined;
    const viewed = useRef(false);

    useEffect(() => {
        if (given || !identity) return;
        let live = true;
        void fetchMyShip(identity).then((j) => live && setMine(j));
        return () => {
            live = false;
        };
    }, [given, identity]);

    // The same two counts the challenge card sent, so its numbers go on.
    const slug = data?.challenge?.gameSlug;
    const props = { gameSlug: slug ?? '', where };
    useEffect(() => {
        if (!slug || viewed.current || !player?.record) return;
        viewed.current = true;
        void player.record({ kind: 'track', name: 'daily_view', props: { gameSlug: slug, where } });
    }, [slug, player, where]);

    const fmt = (n: number) => n.toLocaleString(locale);
    const ship = given ? journey : mine;
    // As on the home card: a ship that has not moved yet is not shown to a first-time visitor.
    const trip = ship && (ship.xp > 0 || where !== 'home') ? tripAsk(ship) : null;
    const challenge = data?.challenge ?? null;
    const game = data?.game ?? null;
    if (!(challenge && game) && !trip) return null;

    const daily = () => {
        if (!challenge || !game || !data) return null;
        const p = data.progress;
        const done = Boolean(p?.done);
        const n = challenge.goal === 'ROUNDS' ? Math.min(p?.rounds ?? 0, challenge.target) : Math.min(Math.floor((p?.playMs ?? 0) / 60_000), challenge.target);
        const label =
            challenge.goal === 'ROUNDS'
                ? t('daily.progressRounds', { n, target: challenge.target })
                : challenge.goal === 'PLAY_MINUTES'
                  ? t('daily.progressMinutes', { n, target: challenge.target })
                  : t('daily.progressScore', { n: fmt(p?.bestScore ?? 0) });
        const why = c.ask.why[(challenge.skill ?? 'any') as keyof ChipAskCopy['ask']['why']] ?? c.ask.why.any;
        return (
            <Card
                testId="ask-daily"
                kicker={c.ask.today}
                task={t(`daily.goal.${challenge.goal}` as TranslationKey, { target: challenge.target, game: gameTitle(game, t) })}
                why={done ? c.ask.done : why}
                done={done}
                share={goalRatio(data)}
                label={label}
                picture={
                    game.image ? (
                        <GameCover title={gameTitle(game, t)} src={cardImageUrl(game.image, 160)} width={96} height={72} loading="lazy" decoding="async" className="hidden h-[72px] w-24 shrink-0 rounded-lg object-cover min-[380px]:block" />
                    ) : null
                }
                action={
                    <Link href={`${playPath(game.id)}?daily=1`} onClick={() => void player?.record({ kind: 'track', name: 'daily_start', props })} className={BUTTON}>
                        {t('daily.play')}
                    </Link>
                }
            />
        );
    };

    return (
        <section aria-labelledby={`ask-title-${where}`} data-testid="chip-asks" className={className}>
            <h2 id={`ask-title-${where}`} className="mb-2 text-lg font-bold text-color_text">
                {c.ask.title}
            </h2>
            <div className={`grid gap-3 ${challenge && game && trip ? 'md:grid-cols-2' : ''}`}>
                {daily()}
                {trip ? (
                    <Card
                        testId="ask-trip"
                        kicker={c.ask.trip}
                        task={fill(c.ask.tripTask, { n: fmt(trip.left) })}
                        why={c.ask.tripWhy[trip.step]}
                        share={trip.have / trip.need}
                        label={fill(c.ask.tripLeft, { have: fmt(trip.have), need: fmt(trip.need) })}
                        action={
                            // A plain <a>: /play/random picks a game on each visit and must not be prefetched.
                            // eslint-disable-next-line @next/next/no-html-link-for-pages -- see above
                            <a href={localePath('/play/random', locale)} className={BUTTON}>
                                {t('daily.play')}
                            </a>
                        }
                    />
                ) : null}
                {where === 'home' ? null : <LampAsk where={where} className={challenge && game && trip ? 'md:col-span-2' : ''} />}
            </div>
        </section>
    );
}

function Card(p: { testId: string; kicker: string; task: string; why: string; done?: boolean; share: number; label: string; picture?: ReactNode; action: ReactNode }) {
    const percent = Math.floor(Math.max(0, Math.min(1, p.share)) * 100);
    return (
        <article data-testid={p.testId} className="flex min-w-0 flex-col rounded-2xl border border-border_detail bg-color_sec p-4">
            <div className="flex flex-1 items-start gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element -- a small SVG */}
                <img src={`/brand/chip-fox/${p.done ? 'chip-cheer' : 'chip-point'}.svg`} alt="" width={64} height={64} loading="lazy" decoding="async" className="h-16 w-16 shrink-0" />
                <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold uppercase tracking-wide text-color_text_sec">{p.kicker}</p>
                    <h3 className="font-bold leading-snug text-color_text">{p.task}</h3>
                    <p className="mt-0.5 text-sm text-color_text_sec">{p.why}</p>
                </div>
                {p.picture}
            </div>
            <div className="mt-3 flex items-center gap-4">
                <div className="min-w-0 flex-1">
                    <div role="progressbar" aria-label={p.task} aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent} className="h-2 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-700">
                        <div className={`h-full rounded-full ${p.done ? 'bg-emerald-500' : 'bg-color_accent'}`} style={{ width: `${percent}%` }} />
                    </div>
                    <p className="mt-1 text-xs text-color_text_sec">{p.label}</p>
                </div>
                {p.action}
            </div>
        </article>
    );
}
