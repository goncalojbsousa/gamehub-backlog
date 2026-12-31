'use client';

/**
 * Phone layout of the journey map: three tabs (map, chest, stamps). The map opens on the level the player is on,
 * with the two above it; the rest of the path is one tap away. The scenes
 * and level badges are crops of the same painting the desktop map uses. Chests
 * always show what is inside, opened or not (docs/quy-tac/02 A2).
 */

import { useState } from 'react';
import Link from '@/src/components/locale-link';
import { useLanguage } from '@/src/context/languageContext';
import { LEVEL_FLOORS, levelTitleKey } from '@/src/lib/gamification/rules';
import type { JourneyMapCopy } from './copy';

/** Points on public/brand/journey/map-2d.webp (1520 × 900). */
const SCENES = [[84, 330], [207, 334], [562, 489], [637, 189], [827, 544], [937, 204], [1077, 494], [1357, 494], [1407, 80]] as const;
const BADGES = [[124, 494], [283, 439], [427, 394], [580, 334], [762, 339], [939, 306], [1106, 266], [1259, 210], [1407, 134]] as const;

/** Shows the part of the painting around one point; `span` is how many source pixels fit across. */
function Crop({ at, span, className }: { at: readonly [number, number]; span: number; className: string }) {
    const width = (1520 / span) * 100;
    const left = Math.min(0, Math.max(100 - width, 50 - (at[0] / 1520) * width));
    return (
        <span aria-hidden className={`relative block overflow-hidden ${className}`}>
            <img src="/brand/journey/map-2d.webp" alt="" loading="lazy" className="absolute top-1/2 max-w-none" style={{ width: `${width}%`, left: `${left}%`, transform: `translateY(-${at[1] / 9}%)` }} />
        </span>
    );
}

type Props = { c: JourneyMapCopy; current: number; rewards: (level: number) => string[] };
/** Levels the map opens with. */
const NEAR = 3;
type Tab = 'map' | 'chest' | 'stamps';

export function JourneyMobile({ c, current, rewards }: Props) {
    const { t, locale } = useLanguage();
    const [tab, setTab] = useState<Tab>('map');
    const [picked, setPicked] = useState<number | null>(null);
    const [whole, setWhole] = useState(false);
    const levels = LEVEL_FLOORS.map((_, i) => i + 1);
    const firstChest = levels.find((n) => n >= current && rewards(n).length > 0) ?? current;
    const level = picked ?? firstChest;
    const next = levels.find((n) => n > current && rewards(n).length > 0);
    const from = (n: number) => t('level.from', { xp: LEVEL_FLOORS[n - 1].toLocaleString(locale) });
    const open = (n: number) => { setPicked(n); setTab('chest'); };

    // The level the player is on and the next two; at the top of the path, the last three.
    const lowest = Math.min(current, levels.length - NEAR + 1);
    const seen = whole ? levels : levels.filter((n) => n >= lowest && n < lowest + NEAR);

    return (
        <div className="mt-3">
            {/* Above the scenes, not floating over them: a tab hid the level under it. */}
            <nav aria-label={c.title} className="flex gap-1 rounded-full bg-slate-900 p-1.5">
                {([['map', '🗺️', c.tabMap], ['chest', '🎁', c.tabChest], ['stamps', '📮', c.stamps]] as const).map(([id, icon, label]) => (
                    <button key={id} type="button" onClick={() => setTab(id)} aria-pressed={tab === id} className={`min-h-11 flex-1 rounded-full px-1 text-xs font-bold ${tab === id ? 'bg-amber-300 text-slate-900' : 'text-white'}`}>
                        <span aria-hidden className="block text-base leading-none">{icon}</span>{label}
                    </button>
                ))}
                <Link href="/chip" className="flex min-h-11 flex-1 flex-col items-center justify-center rounded-full text-xs font-bold text-white">
                    <span aria-hidden className="text-base leading-none">🦊</span>Chip
                </Link>
            </nav>

            {tab === 'map' ? (
                <>
                <ol aria-label={c.mapLabel} className="mt-3 flex flex-col-reverse gap-2.5">
                    {seen.map((n) => (
                        <li key={n}>
                            <button type="button" onClick={() => open(n)} aria-current={n === current ? 'step' : undefined} className={`relative block w-full overflow-hidden rounded-3xl border-4 text-start ${n === current ? 'border-amber-400 shadow-lg shadow-amber-400/50' : 'border-white/80'}`}>
                                <Crop at={SCENES[n - 1]} span={330} className={`w-full ${n === current ? 'h-40' : 'h-28'} ${n > current ? 'brightness-75 saturate-50' : ''}`} />
                                <span className="absolute bottom-2 start-2 max-w-[60%] rounded-2xl bg-slate-900/90 px-3 py-1 text-white">
                                    <span className="block text-sm font-bold">{t(levelTitleKey(n))}</span>
                                    <span className="block text-xs text-amber-200">{n === current ? c.here : n < current ? c.passed : `🔒 ${from(n)}`}</span>
                                </span>
                                <Crop at={BADGES[n - 1]} span={88} className="!absolute end-3 top-1/2 h-14 w-14 -translate-y-1/2 rounded-full shadow-lg" />
                                {n === current ? <img src="/brand/chip-items/chip-base.svg" alt="" className="absolute bottom-1 end-20 w-20" /> : null}
                            </button>
                        </li>
                    ))}
                </ol>
                <button type="button" aria-expanded={whole} onClick={() => setWhole(!whole)} className="mt-3 flex min-h-11 w-full items-center justify-center rounded-full border border-border_detail text-sm font-semibold text-color_text hover:bg-color_hover">
                    {whole ? t('gamif.showLess') : t('level.path')}
                </button>
                </>
            ) : null}

            {tab === 'chest' ? (
                <div className="mt-3 space-y-3" aria-live="polite">
                    <div className="relative overflow-hidden rounded-3xl">
                        <Crop at={SCENES[level - 1]} span={380} className="h-60 w-full brightness-75" />
                        {/* A chest only where there is one: most levels give their medal and nothing else. */}
                        {rewards(level).length > 0
                            ? <span aria-hidden className="absolute inset-0 flex items-center justify-center text-8xl drop-shadow-[0_0_24px_#fde047]">🎁</span>
                            : <span aria-hidden className="absolute inset-0 flex items-center justify-center"><Crop at={BADGES[level - 1]} span={88} className="h-28 w-28 rounded-full shadow-lg" /></span>}
                        <p className="absolute inset-x-0 top-3 text-center text-xl font-bold text-white drop-shadow-[0_2px_4px_#000]">{t('level.pair', { level, title: t(levelTitleKey(level)) })}</p>
                        <p className="absolute bottom-3 start-3 rounded-full bg-slate-900/90 px-3 py-1 text-sm font-semibold text-white">{level > current ? `🔒 ${from(level)}` : rewards(level).length > 0 ? c.got : level === current ? c.here : c.passed}</p>
                    </div>
                    {rewards(level).length > 0 ? (
                        <ul className="space-y-2">
                            {rewards(level).map((name) => (
                                <li key={name} className="rounded-2xl border border-border_detail bg-color_accent/10 p-4 font-semibold text-color_text">🎁 {name}</li>
                            ))}
                        </ul>
                    ) : <p className="rounded-2xl bg-color_accent/10 p-4 text-sm text-color_text">{c.none}</p>}
                    {next ? (
                        <button type="button" onClick={() => setPicked(next)} className="flex min-h-11 w-full items-center gap-3 rounded-2xl bg-slate-900 p-3 text-start text-white">
                            <Crop at={BADGES[next - 1]} span={88} className="h-12 w-12 shrink-0 rounded-full" />
                            <span><span className="block text-sm font-bold">{c.nextChest}</span><span className="block text-xs text-amber-200">{t(levelTitleKey(next))} · {from(next)}</span></span>
                        </button>
                    ) : null}
                </div>
            ) : null}

            {tab === 'stamps' ? (
                <div className="mt-3">
                    <p className="text-lg font-bold text-color_text">{c.stamps} · {current} / {levels.length}</p>
                    <ul className="mt-2 grid grid-cols-3 gap-2.5">
                        {levels.map((n) => (
                            <li key={n}>
                                <button type="button" onClick={() => open(n)} className="block h-full w-full rounded-md border-4 border-dotted border-color_accent/30 bg-white p-1 text-slate-900 shadow">
                                    <span className="relative block">
                                        <Crop at={SCENES[n - 1]} span={220} className={`aspect-[5/6] w-full rounded ${n > current ? 'grayscale brightness-75' : ''}`} />
                                        {n > current ? <span aria-hidden className="absolute inset-0 flex items-center justify-center text-2xl">🔒</span> : null}
                                    </span>
                                    <span className="block py-1 text-xs font-bold leading-tight">{t(levelTitleKey(n))}</span>
                                    <span className="sr-only">{n <= current ? c.got : c.locked}</span>
                                </button>
                            </li>
                        ))}
                    </ul>
                </div>
            ) : null}
        </div>
    );
}
