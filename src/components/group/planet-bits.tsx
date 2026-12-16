'use client';

/**
 * S1 · Small pieces of a group planet shared by /friends, the group page, /daily and the
 * result card: the X Y Z chips, the sign line (zodiac · element · season) and the goal bar.
 * No data import beyond the light theme list.
 */

import { useLanguage } from '@/src/context/languageContext';
import type { TranslationKey } from '@/src/constants/translations';
import { PLANET_THEMES, planetName } from '@/src/lib/planet/themes';
import type { PlanetSign, Pos } from '@/src/lib/planet/coords';

const key = (k: string) => k as TranslationKey;

export function CoordChips({ pos, className = '' }: { pos: Pos; className?: string }) {
    const { t } = useLanguage();
    const n = (v: number) => String(v).replace('-', '−');
    return (
        <span
            className={`inline-flex items-center gap-2 rounded-md bg-color_hover px-2 py-0.5 font-mono text-xs text-color_text ${className}`}
            aria-label={t('s1.coordsAria', { x: pos.x, y: pos.y, z: pos.z })}
        >
            <span aria-hidden><b className="text-red-500">X</b> {n(pos.x)}</span>
            <span aria-hidden><b className="text-emerald-600 dark:text-emerald-400">Y</b> {n(pos.y)}</span>
            <span aria-hidden><b className="text-sky-600 dark:text-sky-400">Z</b> {n(pos.z)}</span>
        </span>
    );
}

export function SignLine({ sign, className = '' }: { sign: PlanetSign; className?: string }) {
    const { t } = useLanguage();
    return (
        <span className={`text-xs text-color_text_sec ${className}`}>
            {t('s1.signLine', { zodiac: t(key(`s1.z.${sign.zodiac}`)), element: t(key(`s1.e.${sign.element}`)), season: t(key(`s1.s.${sign.season}`)) })}
        </span>
    );
}

/** The weekly goal as a bar; `pct` 0–100. Green, the group's shared bar, never one person's score. */
export function GoalBar({ xp, goal, label, className = '' }: { xp: number; goal: number; label: string; className?: string }) {
    const pct = goal > 0 ? Math.min(100, Math.round((xp / goal) * 100)) : 0;
    return (
        <div
            role="progressbar"
            aria-label={label}
            aria-valuemin={0}
            aria-valuemax={goal}
            aria-valuenow={Math.min(xp, goal)}
            className={`h-2.5 overflow-hidden rounded-full bg-color_hover ${className}`}
        >
            <div className="h-full rounded-full bg-emerald-500 transition-[width] duration-700 ease-out motion-reduce:transition-none" style={{ width: `${pct}%` }} />
        </div>
    );
}

export function themeLabel(id: string, locale: string): string {
    const theme = PLANET_THEMES.find((x) => x.id === id);
    return theme ? planetName(theme, locale) : id;
}
