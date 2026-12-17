/*
 * SPDX-License-Identifier: Apache-2.0
 * Game9K port of the 3D Pocket World Terrarium UI (xuankhanh1612/3DPocketWorldTerrarium @ 03659cc,
 * src/components/ThemeBrowserModal.tsx). The source lets a player dress the planet in any of 35
 * themes; Game9K dropped that (docs/nghiep-vu/23-hanh-trinh-he-mat-troi.md mục 4a): the group owns
 * the Earth, then collects the planets in one fixed order of ten stages. So the theme menu lists
 * those stages in that order; a stage not reached yet keeps its padlock and says what opens it.
 * Nothing is chosen, bought or drawn by chance.
 */

'use client';

import Link from 'next/link';
import { STAGES, STAGE_COUNT } from '@/src/lib/journey/stages';
import { stageStateOf, type StageShip } from '@/src/lib/planet/menus';
import type { Gate } from './gate';

export type { StageShip };

const ICON: Record<(typeof STAGES)[number]['id'], string> = {
    earth: '🌍',
    moon: '🌙',
    mars: '🔴',
    venus: '🌕',
    mercury: '⚫',
    jupiter: '🟠',
    saturn: '🪐',
    uranus: '🔵',
    neptune: '🌀',
    sun: '☀️',
};

export function StagesPanel({ gate, ship, base }: { gate: Gate; ship: StageShip | null; base: string }) {
    const { t, locale } = gate;
    return (
        <div className="space-y-3">
            <p className="text-xs text-stone-600 dark:text-stone-300">{t('pmenu.stagesLead')}</p>
            <ol className="divide-y divide-stone-200 rounded-xl border border-stone-200 dark:divide-stone-700 dark:border-stone-700">
                {STAGES.map((s) => {
                    const st = stageStateOf(s.n, ship);
                    const name = locale === 'vi' ? s.vi : s.en;
                    const owned = st === 'home' || st === 'done';
                    const row = (
                        <>
                            <span aria-hidden="true" className="w-6 text-center text-lg leading-none">
                                {ICON[s.id]}
                            </span>
                            <span className="min-w-0 flex-1">
                                <span className="block truncate font-medium">
                                    <span className="text-stone-500 dark:text-stone-400">{t('j3.hub.stageOf', { n: s.n, total: STAGE_COUNT })} · </span>
                                    {name}
                                </span>
                                <span className={`block text-[11px] leading-tight ${owned ? 'text-emerald-700 dark:text-emerald-400' : st === 'current' ? 'text-sky-700 dark:text-sky-400' : 'text-stone-500 dark:text-stone-400'}`}>
                                    {st === 'home'
                                        ? t('j2.state.home')
                                        : st === 'done'
                                          ? t('j2.state.collected')
                                          : st === 'current'
                                            ? t('j2.state.current')
                                            : st === 'waiting'
                                              ? t('j2.state.waiting')
                                              : t('pmenu.stageLocked', { prev: STAGES[s.n - 2]?.[locale === 'vi' ? 'vi' : 'en'] ?? '' })}
                                </span>
                            </span>
                            {owned ? (
                                <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">✓</span>
                            ) : st === 'locked' || st === 'waiting' ? (
                                <span aria-hidden="true" className="flex-none rounded-full bg-stone-900/80 px-1.5 py-0.5 text-[11px] font-semibold leading-none text-amber-200">
                                    🔒
                                </span>
                            ) : (
                                <span aria-hidden="true">›</span>
                            )}
                        </>
                    );
                    // Owned stages open their review page; the current one opens the journey; the rest only say what opens them.
                    const href = owned ? `${base}/journey/${s.id}` : st === 'current' ? `${base}/journey` : null;
                    return (
                        <li key={s.id}>
                            {href ? (
                                <Link href={href} prefetch={false} className="flex min-h-11 w-full items-center gap-2 px-3 py-1.5 text-left text-sm hover:bg-stone-50 dark:hover:bg-stone-800">
                                    {row}
                                </Link>
                            ) : (
                                <div className="flex min-h-11 w-full items-center gap-2 px-3 py-1.5 text-left text-sm text-stone-600 dark:text-stone-300" aria-label={`${name} — ${t('workshop.locked')}`}>
                                    {row}
                                </div>
                            )}
                        </li>
                    );
                })}
            </ol>
        </div>
    );
}
