'use client';

/**
 * 2D journey map of the nine levels. The painting is the backdrop; milestones,
 * Chip and the chests are drawn over it from the same level rules and item
 * catalogue the rest of the site uses. Every chest shows its contents before it
 * opens: nothing here is random (docs/quy-tac/02 A2).
 */

import { useState } from 'react';
import Link from '@/src/components/locale-link';
import { useLanguage } from '@/src/context/languageContext';
import { useOptionalPlayer } from '@/src/context/playerContext';
import { useProgressState } from '@/src/components/progress/use-progress-state';
import { LEVEL_FLOORS, levelProgress, levelTitleKey } from '@/src/lib/gamification/rules';
import { PIECES, garageItemsAt } from '@/src/lib/chip/station';
import { useGarageCopy } from '../../chip/garage/copy';
import { useStationCopy } from '../../chip/station/copy';
import { useJourneyMapCopy } from './copy';
import { JourneyMobile } from './journey-mobile';
import { Depth } from './depth';

/** Plaque centres on public/brand/journey/map-2d.webp (1520 × 900). */
const SPOTS = [[124, 554], [283, 498], [427, 451], [576, 391], [762, 395], [939, 362], [1107, 320], [1259, 264], [1405, 189]] as const;

const MENUS = [
    ['chip', 'chipSub', '/chip/garage'],
    ['ship', 'shipSub', '/chip/garage#ship'],
    ['car', 'carSub', '/chip/garage#vehicles'],
    ['station', 'stationSub', '/chip/station'],
] as const;

export function JourneyMap() {
    const { t, locale } = useLanguage();
    const c = useJourneyMapCopy();
    const garage = useGarageCopy();
    const station = useStationCopy();
    const player = useOptionalPlayer();
    const { state } = useProgressState();
    const xp = player?.progress?.totalXp ?? 0;
    const current = levelProgress(xp).level;
    const [picked, setPicked] = useState<number | null>(null);
    const level = picked ?? current;

    const rewards = (n: number): string[] => [
        ...garageItemsAt({ kind: 'level', level: n }).map((id) => (garage.items as Record<string, { name: string }>)[id]?.name ?? id),
        ...PIECES.filter((p) => p.mark.kind === 'level' && p.mark.level === n).map((p) => station.pieces[p.id].name),
    ];
    const shown = rewards(level);
    const [chipX, chipY] = SPOTS[current - 1];

    // Chip must not be drawn on level 1 before the real level is known.
    if (state === 'failed') return null;
    if (state === 'loading') return <div aria-hidden className="min-h-[40rem] rounded-lg border border-border_detail bg-color_sec motion-safe:animate-pulse" />;

    return (
        <section aria-labelledby="journey-map-title" className="rounded-lg border border-border_detail bg-color_sec p-3 sm:p-4">
            <h2 id="journey-map-title" className="text-lg font-semibold text-color_text">{c.title}</h2>
            <p className="mt-1 text-sm text-color_text_sec">{c.lead}</p>

            <Depth>
            <div className="lg:hidden">
                <JourneyMobile c={c} current={current} rewards={rewards} />
            </div>

            <div className="hidden lg:block">

            <div className="mt-3 overflow-x-auto rounded-lg" dir="ltr">
                <div role="group" aria-label={c.mapLabel} className="relative aspect-[1520/900] w-full">
                    <img src="/brand/journey/map-2d.webp" alt="" width={1520} height={900} loading="lazy" className="h-full w-full" />
                    {LEVEL_FLOORS.map((floor, i) => {
                        const n = i + 1;
                        const [x, y] = SPOTS[i];
                        return (
                            <button
                                key={floor}
                                type="button"
                                onClick={() => setPicked(n)}
                                aria-pressed={n === level}
                                aria-current={n === current ? 'step' : undefined}
                                style={{ left: `${x / 15.2}%`, top: `${(y - 20) / 9}%` }}
                                className={`absolute min-h-11 w-max -translate-x-1/2 whitespace-nowrap rounded-lg border-2 px-1 py-0.5 text-center leading-tight text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-white ${n === level ? 'border-white bg-slate-900' : 'border-amber-300 bg-slate-900/95'}`}
                            >
                                <span className="block text-[11px] font-bold">{rewards(n).length > 0 ? (n <= current ? '🔓 ' : '🎁 ') : ''}{t(levelTitleKey(n))}</span>
                                <span className="block text-[10px] text-amber-200">{t('level.from', { xp: floor.toLocaleString(locale) })}</span>
                            </button>
                        );
                    })}
                    <div className="pointer-events-none absolute flex -translate-x-1/2 -translate-y-full flex-col items-center" style={{ left: `${chipX / 15.2}%`, top: `${(chipY - 95) / 9}%` }}>
                        <span className="whitespace-nowrap rounded-full bg-orange-700 px-2 text-[11px] font-bold text-white">{c.here}</span>
                        <img src="/brand/chip-items/chip-base.svg" alt="" className="w-14" />
                    </div>
                </div>
            </div>

            <div aria-live="polite" className="mt-3 rounded-lg bg-color_accent/10 p-3 text-sm text-color_text">
                <p className="font-semibold">
                    {t('level.pair', { level, title: t(levelTitleKey(level)) })}
                    {shown.length > 0 ? ` · ${level <= current ? c.got : c.locked}` : ''}
                </p>
                <p className="mt-1">{shown.length > 0 ? `🎁 ${shown.join(' · ')}` : c.none}</p>
            </div>

            </div>
            </Depth>

            <nav aria-label={c.title} className="mt-3 grid grid-cols-2 gap-2 lg:grid-cols-4">
                {MENUS.map(([title, sub, href]) => (
                    <Link key={title} href={href} className="min-h-11 rounded-lg border border-border_detail p-3 text-color_text hover:border-color_accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-color_accent">
                        <span className="block text-sm font-semibold">🧰 {c[title]}</span>
                        <span className="block text-xs text-color_text_sec">{c[sub]}</span>
                    </Link>
                ))}
            </nav>
        </section>
    );
}
