/*
 * SPDX-License-Identifier: Apache-2.0
 * Game9K port of the 3D Pocket World Terrarium UI (xuankhanh1612/3DPocketWorldTerrarium @ 03659cc,
 * src/components/ThemeBrowserModal.tsx: 35 themes in five families).
 */

'use client';

import { useState } from 'react';
import { PLANET_THEMES, planetImage, planetName, type PlanetCategory } from '@/src/lib/planet/themes';
import type { Gate } from './gate';
import { dyn } from './labels';
import { LockTag } from './lock';
import { Section } from './section';

const CATEGORIES: PlanetCategory[] = ['seasons', 'elements', 'zodiac', 'holidays', 'planets'];

export function ThemePanel({ gate, activeTheme, onSelect }: { gate: Gate; activeTheme: string; onSelect: (themeId: string) => void }) {
    const { t, locale } = gate;
    const [cat, setCat] = useState<PlanetCategory>(() => PLANET_THEMES.find((p) => p.id === activeTheme)?.category ?? 'seasons');
    const menuOpen = gate.open('menu:themes');
    return (
        <Section title={t('workshop.menu.themes')} menu="menu:themes" gate={gate}>
            <div role="tablist" aria-label={t('workshop.menu.themes')} className="flex gap-1 overflow-x-auto pb-1">
                {CATEGORIES.map((c) => (
                    <button
                        key={c}
                        type="button"
                        role="tab"
                        aria-selected={cat === c}
                        onClick={() => setCat(c)}
                        className={`h-11 flex-none rounded-full px-3 text-sm ${cat === c ? 'bg-stone-900 text-white dark:bg-white dark:text-stone-900' : 'bg-stone-100 text-stone-700 dark:bg-stone-800 dark:text-stone-200'}`}
                    >
                        {t(dyn(`workshop.cat.${c}`))}
                    </button>
                ))}
            </div>
            <ul className="grid grid-cols-2 gap-2">
                {PLANET_THEMES.filter((p) => p.category === cat).map((p) => {
                    const id = `theme:${p.id}`;
                    const open = gate.open(id);
                    const locked = !open || (!menuOpen && p.id !== activeTheme);
                    const name = planetName(p, locale);
                    return (
                        <li key={p.id}>
                            <button
                                type="button"
                                aria-pressed={activeTheme === p.id}
                                aria-label={locked ? `${name} — ${t('workshop.needXp', { xp: gate.need(open ? 'menu:themes' : id).toLocaleString('vi-VN') })}` : name}
                                onClick={() => {
                                    if (locked) return gate.locked(open ? 'menu:themes' : id);
                                    if (!gate.canEdit) return gate.viewerOnly();
                                    onSelect(p.id);
                                }}
                                className={`relative block w-full overflow-hidden rounded-xl border text-left ${activeTheme === p.id ? 'border-emerald-500 ring-2 ring-emerald-500' : 'border-stone-200 dark:border-stone-700'}`}
                            >
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                    src={planetImage(p.id, 600)}
                                    alt=""
                                    width={600}
                                    height={600}
                                    loading="lazy"
                                    decoding="async"
                                    className={`aspect-[4/3] w-full object-cover ${locked ? 'opacity-50 grayscale' : ''}`}
                                />
                                <span className="flex min-h-11 items-center gap-1 bg-white px-2 py-1 text-xs font-medium text-stone-800 dark:bg-stone-900 dark:text-stone-100">
                                    <span className="min-w-0 flex-1 line-clamp-2">{name}</span>
                                </span>
                                {locked ? (
                                    <span className="absolute right-1 top-1">
                                        <LockTag xp={Math.max(gate.need(id), open ? gate.need('menu:themes') : 0)} t={t} compact />
                                    </span>
                                ) : null}
                            </button>
                        </li>
                    );
                })}
            </ul>
        </Section>
    );
}
