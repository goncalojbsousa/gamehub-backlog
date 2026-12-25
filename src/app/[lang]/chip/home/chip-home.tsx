'use client';

/**
 * Nhà của Chip (/chip/home, docs/nghiep-vu/45-nuoi-chip.md, giai đoạn 1).
 *
 * Chip in the garden with 9KShip, one mood label and one line, three small care actions
 * (feed, pet, bedtime), how Chip grows with the Journey and the ranks, gifts, and the
 * "show on the home page" switch. The main button leads back to the games.
 *
 * Nothing here is ever shown on a game page. Care gives no XP; a day away costs nothing;
 * the under-18 day limit puts Chip (and care) to bed.
 */

import Link from '@/src/components/locale-link';
import { useLanguage } from '@/src/context/languageContext';
import { localePath } from '@/src/lib/i18n/locale-path';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useOptionalPlayer } from '@/src/context/playerContext';
import { useChipCare } from '@/src/lib/chip/use-chip-care';
import {
    FOODS,
    FRIEND_DAYS,
    POSE_FOR_MOOD,
    TRICK_COUNT,
    canPutToBed,
    careDoneToday,
    careOpen,
    growthFor,
    isNight,
    nextGrowthStage,
    poseSrc,
    tricksKnown,
    type CareAction,
    type Food,
} from '@/src/lib/chip/care';
import dynamic from 'next/dynamic';
import { useJourney } from '@/src/components/journey/hub/use-journey';
import type { JourneyPayload } from '@/src/components/journey/hub/model';
import { useGarden } from '@/src/lib/chip/use-garden';
import { fill, useChipHomeCopy } from './copy';
import { ChipLaunch } from '@/src/components/play/chip-launch/chip-launch';

// Đợt 2: the Garage things and the family garden load after the page (Garage words and catalogue).
const ChipThings = dynamic(() => import('./chip-home-extras').then((m) => m.ChipThings), { ssr: false });
const GardenShip = dynamic(() => import('./chip-home-extras').then((m) => m.GardenShip), { ssr: false });
const FamilyGarden = dynamic(() => import('./chip-home-extras').then((m) => m.FamilyGarden), { ssr: false });

const FOOD_ICON: Record<Food, string> = { chestnut: '🌰', blueberry: '🫐', apple: '🍎' };
const STROKES_TO_PET = 4;

type Sheet = null | 'feed' | 'pet';

export function ChipHome() {
    const c = useChipHomeCopy();
    const { locale } = useLanguage();
    const player = useOptionalPlayer();
    const care = useChipCare({ onChipHome: true });
    const { garden, loaded: gardenLoaded } = useGarden();
    // Cả nhà nuôi chung một Chip (quyết định 2): in a Family group, Chip grows with the group's Journey.
    const ship = useJourney(garden.group ? { kind: 'group', id: garden.group.id } : { kind: 'me' });
    const journey = { data: ship.data, loaded: ship.state !== 'loading' };
    const [sheet, setSheet] = useState<Sheet>(null);
    const [said, setSaid] = useState<string | null>(null);
    const [now, setNow] = useState<Date | null>(null);

    useEffect(() => setNow(new Date()), [care.mood]);

    const { mood, meta, limit } = care;
    const open = careOpen(limit);
    const night = now ? isNight(now) : false;
    const stage = journey.data ? journey.data.current : null;
    const growth = growthFor(journey.data ? stage : 1);
    const next = nextGrowthStage(growth);
    const tricks = tricksKnown(player?.progress?.level);
    const line = said ?? (limit === 'hit' ? c.limitAsleep : c.say[mood]);
    const today = now ?? new Date();

    const act = useCallback(
        async (action: CareAction, food?: Food) => {
            await care.act(action, food);
            if (action === 'feed' && food) setSaid(c.fed[food]);
            if (action === 'pet') setSaid(c.petDone);
            if (action === 'sleep') setSaid(c.sleepDone);
        },
        [care, c]
    );

    // A new mood (asleep, woke up) replaces the last reaction.
    useEffect(() => setSaid(null), [mood]);

    const pose = POSE_FOR_MOOD[limit === 'hit' ? 'asleep' : mood];

    return (
        <div className="mx-auto w-full max-w-[1680px] px-4 pb-10 lg:px-6 2xl:px-8">
            <div className="flex flex-col gap-4 lg:grid lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start lg:gap-x-5 xl:grid-cols-[minmax(0,1fr)_24rem]">
                <div className="flex min-w-0 flex-col gap-4">
                    <div className="grid gap-4 xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] xl:items-start">
                        <section aria-labelledby="chip-home-title">
                            <div className="mb-2 flex items-baseline justify-between gap-3">
                                <h1 id="chip-home-title" className="text-2xl font-bold text-color_text">
                                    {c.title}
                                </h1>
                                <span className="truncate text-sm text-color_text_sec">
                                    {c.mine} · {c.growth[growth]}
                                </span>
                            </div>
                            <Garden
                                night={night || mood === 'asleep'}
                                pose={pose}
                                line={care.ready ? line : c.loading}
                                moodLabel={limit === 'hit' ? c.mood.asleep : c.mood[mood]}
                                journey={journey.data}
                            />
                        </section>

                        <section aria-labelledby="chip-care-title" className="rounded-2xl border border-border_detail bg-color_sec p-4">
                            <h2 id="chip-care-title" className="text-lg font-bold text-color_text">
                                {c.careTitle}
                            </h2>
                            <p className="text-sm text-color_text_sec">{open ? c.careHint : c.careResting}</p>
                            <div className="mt-3 grid grid-cols-3 gap-2">
                                <CareButton icon="🌰" label={c.feed} done={careDoneToday(meta, 'feed', today)} doneLabel={c.doneToday} disabled={!open || mood === 'asleep'} onClick={() => setSheet('feed')} />
                                <CareButton icon="🤲" label={c.pet} done={careDoneToday(meta, 'pet', today)} doneLabel={c.doneToday} disabled={!open || mood === 'asleep'} onClick={() => setSheet('pet')} />
                                <CareButton
                                    icon="🌙"
                                    label={c.sleep}
                                    note={canPutToBed(mood) ? undefined : c.sleepWhen}
                                    done={false}
                                    doneLabel={c.doneToday}
                                    disabled={!open || !canPutToBed(mood)}
                                    onClick={() => void act('sleep')}
                                />
                            </div>
                            {sheet === 'feed' ? <FeedPanel c={c} onPick={(f) => void act('feed', f).then(() => setSheet(null))} onClose={() => setSheet(null)} /> : null}
                            {sheet === 'pet' ? <PetPanel c={c} pose={pose} onDone={() => void act('pet').then(() => setSheet(null))} onClose={() => setSheet(null)} /> : null}
                            {/* Phóng Chip chọn game (20/12/2026): just before the random button, same games. */}
                            <ChipLaunch variant="inline" className="mt-4 border-t border-border_detail pt-4" />
                            <div className="mt-4 flex flex-col gap-1.5">
                                {/* A plain <a>: /play/random must not be prefetched (it picks a game on each visit). */}
                                {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- see above */}
                                <a
                                    href={localePath('/play/random', locale)}
                                    className="inline-flex min-h-11 w-full items-center justify-center rounded-xl bg-color_accent px-4 font-bold text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_accent dark:text-background"
                                >
                                    ▶ {c.play}
                                </a>
                                <span className="text-xs text-color_text_sec">{c.playHint}</span>
                            </div>
                        </section>
                    </div>

                    <section aria-labelledby="chip-grow-title" className="rounded-2xl border border-border_detail bg-color_sec p-4">
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                            <h2 id="chip-grow-title" className="text-lg font-bold text-color_text">
                                {c.growTitle}
                            </h2>
                            <span className="rounded-full bg-orange-50 px-3 py-1 text-xs font-semibold text-orange-800 dark:bg-orange-950 dark:text-orange-200">
                                {next === null ? c.growDone : next > 10 ? c.growth.navigator : fill(c.growNext, { next: c.growth[growthFor(next)], stage: next })}
                            </span>
                        </div>
                        <div className="mt-3 grid grid-cols-10 gap-1" aria-hidden>
                            {Array.from({ length: 10 }, (_, i) => {
                                const n = i + 1;
                                const doneStage = stage === null ? journey.data !== null : n < (stage ?? 1);
                                const current = stage === n;
                                return (
                                    <span key={n} className="block h-2.5 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-700">
                                        <span
                                            className="block h-full rounded-full bg-emerald-500"
                                            style={{ width: doneStage ? '100%' : current ? `${journey.data?.percent ?? 0}%` : '0%' }}
                                        />
                                    </span>
                                );
                            })}
                        </div>
                        <p className="mt-2 text-sm text-color_text_sec">
                            {!journey.loaded ? c.loading : !journey.data ? c.noJourney : stage === null ? c.seasonDone : fill(c.stageLine, { n: stage, percent: journey.data.percent })}
                        </p>
                        <h3 className="mt-4 text-sm font-bold text-color_text">{c.tricksTitle}</h3>
                        <p className="text-xs text-color_text_sec">{c.tricksHint}</p>
                        <ul className="mt-2 flex flex-wrap gap-1.5">
                            {c.tricks.slice(0, TRICK_COUNT).map((t, i) => (
                                <li
                                    key={t}
                                    className={`rounded-full border border-border_detail px-2.5 py-1 text-xs ${i < tricks ? 'text-color_text' : 'text-color_text_sec opacity-70'}`}
                                >
                                    {i < tricks ? '✓ ' : '🔒 '}
                                    {t}
                                </li>
                            ))}
                        </ul>
                    </section>
                    <div className="grid gap-4 xl:grid-cols-2 xl:items-start">
                        <FamilyGarden c={c} garden={garden} loaded={gardenLoaded} />
                    </div>
                </div>

                <aside className="flex min-w-0 flex-col gap-4">
                    <ChipThings c={c} journey={journey.data} />
                    <section aria-labelledby="chip-gifts-title" className="rounded-2xl border border-border_detail bg-color_sec p-4">
                        <h2 id="chip-gifts-title" className="text-lg font-bold text-color_text">
                            {c.giftsTitle}
                        </h2>
                        {meta.gifts.length === 0 ? (
                            <p className="mt-1 text-sm text-color_text_sec">{c.giftsEmpty}</p>
                        ) : (
                            <ul className="mt-2 flex flex-col gap-1 text-sm text-color_text">
                                {meta.gifts.map((g, i) => (
                                    <li key={`${g}-${i}`}>🎁 {c.gifts[g]}</li>
                                ))}
                            </ul>
                        )}
                        <p className="mt-3 text-sm font-semibold text-color_text">
                            {meta.careDays.length >= FRIEND_DAYS ? `💛 ${c.friendDone}` : fill(c.friend, { n: meta.careDays.length })}
                        </p>
                        {meta.careDays.length < FRIEND_DAYS ? <p className="text-xs text-color_text_sec">{c.friendHint}</p> : null}
                    </section>

                    <section aria-labelledby="chip-show-title" className="rounded-2xl border border-border_detail bg-color_sec p-4">
                        <h2 id="chip-show-title" className="text-lg font-bold text-color_text">
                            {c.homeTitle}
                        </h2>
                        <button
                            type="button"
                            onClick={() => void care.setHidden(!meta.hidden)}
                            className="mt-2 min-h-11 w-full rounded-xl border border-border_detail bg-color_sec px-4 text-sm font-semibold text-color_text hover:bg-color_hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_accent"
                        >
                            {meta.hidden ? c.showOnHome : c.hideOnHome}
                        </button>
                        <p className="mt-3 text-xs text-color_text_sec">{c.promise}</p>
                        <Link href="/journey" className="mt-2 inline-flex min-h-11 items-center text-sm font-semibold text-color_accent hover:underline">
                            {c.growTitle} · 9KShip ›
                        </Link>
                    </section>
                </aside>
            </div>

            {care.welcome ? <Welcome c={c} gift={c.gifts[care.welcome.gift]} onClose={care.dismissWelcome} /> : null}
        </div>
    );
}

function Garden({ night, pose, line, moodLabel, journey }: { night: boolean; pose: string; line: string; moodLabel: string; journey: JourneyPayload | null }) {
    return (
        <div
            className={`relative h-72 overflow-hidden rounded-2xl border border-border_detail sm:h-80 lg:h-[26rem] ${night ? 'bg-gradient-to-b from-indigo-950 via-indigo-900 to-emerald-900' : 'bg-gradient-to-b from-sky-200 via-sky-100 to-emerald-200'}`}
        >
            <span aria-hidden className={`absolute right-6 top-5 h-11 w-11 rounded-full ${night ? 'bg-amber-100 shadow-[0_0_0_8px_rgba(254,243,199,0.15)]' : 'bg-amber-200 shadow-[0_0_0_10px_rgba(253,230,138,0.35)]'}`} />
            <span aria-hidden className="absolute inset-x-0 bottom-0 h-[38%] rounded-t-[50%] bg-emerald-300/80 dark:bg-emerald-800/80" />
            <div className="absolute bottom-[20%] right-[5%] w-32 sm:w-40 lg:w-52">
                <GardenShip journey={journey} />
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element -- small SVGs, nothing to optimise */}
            <img
                src={poseSrc(pose)}
                alt=""
                width={240}
                height={240}
                className="absolute bottom-[6%] left-1/2 w-40 -translate-x-1/2 motion-safe:transition-transform sm:w-48 lg:w-60"
                decoding="async"
            />
            <p role="status" aria-live="polite" className="absolute left-3 right-3 top-3 max-w-[70%] rounded-2xl border-2 border-[#1E1B4B] bg-white px-3 py-2 text-sm font-semibold text-[#1E1B4B] sm:left-4 sm:top-4">
                {line}
            </p>
            <span className="absolute bottom-3 left-3 rounded-full bg-white/90 px-3 py-1 text-sm font-semibold text-orange-800">{moodLabel}</span>
        </div>
    );
}

function CareButton(props: { icon: string; label: string; note?: string; done: boolean; doneLabel: string; disabled: boolean; onClick: () => void }) {
    return (
        <button
            type="button"
            disabled={props.disabled}
            onClick={props.onClick}
            className="flex min-h-[4.75rem] flex-col items-center justify-center gap-0.5 rounded-xl border border-border_detail bg-background px-1 text-center text-sm font-bold text-color_text hover:bg-color_hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_accent disabled:cursor-not-allowed disabled:opacity-50"
        >
            <span aria-hidden className="text-2xl leading-none">
                {props.icon}
            </span>
            {props.label}
            {props.done ? <span className="text-[11px] font-medium text-color_text_sec">✓ {props.doneLabel}</span> : props.note ? <span className="text-[11px] font-medium text-color_text_sec">{props.note}</span> : null}
        </button>
    );
}

type C = ReturnType<typeof useChipHomeCopy>;

function FeedPanel({ c, onPick, onClose }: { c: C; onPick: (f: Food) => void; onClose: () => void }) {
    return (
        <div className="mt-3 rounded-xl border border-border_detail bg-background p-3" role="group" aria-label={c.feed}>
            <div className="grid grid-cols-3 gap-2">
                {FOODS.map((f) => (
                    <button
                        key={f}
                        type="button"
                        onClick={() => onPick(f)}
                        className="flex min-h-[4.5rem] flex-col items-center justify-center rounded-xl border border-border_detail bg-color_sec text-sm font-bold text-color_text hover:bg-color_hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-color_accent"
                    >
                        <span aria-hidden className="text-3xl leading-none">
                            {FOOD_ICON[f]}
                        </span>
                        {c.food[f]}
                    </button>
                ))}
            </div>
            <div className="mt-2 flex items-center justify-between gap-2">
                <p className="text-xs text-color_text_sec">{c.feedHint}</p>
                <button type="button" onClick={onClose} className="min-h-11 shrink-0 rounded-lg px-3 text-sm font-semibold text-color_text_sec hover:bg-color_hover">
                    {c.close}
                </button>
            </div>
        </div>
    );
}

function PetPanel({ c, pose, onDone, onClose }: { c: C; pose: string; onDone: () => void; onClose: () => void }) {
    const [strokes, setStrokes] = useState(0);
    const last = useRef<{ x: number; t: number } | null>(null);
    const finished = useRef(false);
    const add = useCallback(() => {
        setStrokes((n) => {
            const next = Math.min(STROKES_TO_PET, n + 1);
            if (next >= STROKES_TO_PET && !finished.current) {
                finished.current = true;
                window.setTimeout(onDone, 500);
            }
            return next;
        });
    }, [onDone]);
    return (
        <div className="mt-3 rounded-xl border border-border_detail bg-background p-3" role="group" aria-label={c.pet}>
            <div
                className="relative mx-auto flex h-40 touch-none select-none items-end justify-center overflow-hidden rounded-xl bg-orange-50 dark:bg-orange-950/40"
                onPointerMove={(e) => {
                    // A stroke: the pointer (mouse hover or finger drag) travels 60 px sideways.
                    const p = last.current;
                    if (!p) {
                        last.current = { x: e.clientX, t: e.timeStamp };
                        return;
                    }
                    if (Math.abs(e.clientX - p.x) > 60) {
                        last.current = { x: e.clientX, t: e.timeStamp };
                        add();
                    }
                }}
                onPointerLeave={() => (last.current = null)}
            >
                {/* eslint-disable-next-line @next/next/no-img-element -- small SVG */}
                <img src={poseSrc(strokes >= STROKES_TO_PET ? 'chip-cheer' : pose === 'chip-sleep' ? 'chip-wave' : pose)} alt="" width={160} height={160} className="w-36" draggable={false} />
                {strokes > 0 ? (
                    <span aria-hidden className="absolute right-6 top-4 text-2xl text-rose-400 motion-safe:animate-bounce">
                        ♥
                    </span>
                ) : null}
            </div>
            <div className="mt-2 flex justify-center gap-1" aria-label={`${strokes}/${STROKES_TO_PET}`}>
                {Array.from({ length: STROKES_TO_PET }, (_, i) => (
                    <span key={i} className={`h-2 w-7 rounded-full ${i < strokes ? 'bg-rose-400' : 'bg-rose-100 dark:bg-rose-900'}`} />
                ))}
            </div>
            <p className="mt-2 text-center text-xs text-color_text_sec">{c.petHint}</p>
            <div className="mt-2 flex gap-2">
                <button type="button" onClick={onClose} className="min-h-11 flex-1 rounded-xl border border-border_detail bg-color_sec text-sm font-semibold text-color_text hover:bg-color_hover">
                    {c.close}
                </button>
                <button type="button" onClick={add} className="min-h-11 flex-1 rounded-xl bg-color_accent text-sm font-bold text-white dark:text-background">
                    🤲 {c.petButton}
                </button>
            </div>
        </div>
    );
}

function Welcome({ c, gift, onClose }: { c: C; gift: string; onClose: () => void }) {
    const ref = useRef<HTMLButtonElement>(null);
    useEffect(() => ref.current?.focus(), []);
    return (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-4 sm:items-center" role="dialog" aria-modal="true" aria-labelledby="chip-welcome-title">
            <div className="w-full max-w-sm rounded-2xl bg-background p-5 text-center shadow-xl">
                {/* eslint-disable-next-line @next/next/no-img-element -- small SVG */}
                <img src={poseSrc('chip-wave')} alt="" width={140} height={140} className="mx-auto w-32" />
                <h2 id="chip-welcome-title" className="mt-2 text-xl font-bold text-color_text">
                    {c.welcomeTitle}
                </h2>
                <p className="mt-1 text-sm text-color_text">{c.welcomeLine}</p>
                <p className="mt-3 rounded-xl bg-emerald-50 px-3 py-2 text-sm text-emerald-900 dark:bg-emerald-950 dark:text-emerald-100">🎁 {fill(c.welcomeGift, { gift })}</p>
                <button ref={ref} type="button" onClick={onClose} className="mt-4 min-h-11 w-full rounded-xl bg-color_accent font-bold text-white dark:text-background">
                    {c.welcomeOk}
                </button>
            </div>
        </div>
    );
}
