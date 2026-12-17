/*
 * SPDX-License-Identifier: Apache-2.0
 * Game9K port of the 3D Pocket World Terrarium UI (xuankhanh1612/3DPocketWorldTerrarium @ 03659cc).
 * A padlock and the share of stage 1 (and group XP) it needs, shown next to every entry still locked.
 */

'use client';

import type { ReactNode } from 'react';
import type { Translate } from './labels';

const fmt = (n: number) => n.toLocaleString('vi-VN');

/** "🔒 34%" (compact) or "🔒 34% · 1.020 XP" next to a locked entry; XP alone when there is no share. */
export function LockTag({ xp, pct, t, compact = false }: { xp: number; pct?: number; t: Translate; compact?: boolean }) {
    const hasPct = pct !== undefined && Number.isFinite(pct);
    return (
        <span className="inline-flex flex-none items-center gap-0.5 rounded-full bg-stone-900/80 px-1.5 py-0.5 text-[11px] font-semibold leading-none text-amber-200">
            <span aria-hidden="true">🔒</span>
            <span>{hasPct ? (compact ? `${pct}%` : t('earth.needPct', { pct: pct as number, xp: fmt(xp) })) : compact ? fmt(xp) : t('workshop.needXp', { xp: fmt(xp) })}</span>
        </span>
    );
}

/**
 * A button that works when its entry is open and, when it is locked, shows the padlock and
 * explains how much XP the group still needs instead of acting.
 */
export function LockButton({
    locked,
    xp,
    pct,
    onLocked,
    onClick,
    active = false,
    disabled = false,
    label,
    t,
    className = '',
    children,
}: {
    locked: boolean;
    xp: number;
    /** Share of stage 1 that opens it. */
    pct?: number;
    onLocked: () => void;
    onClick: () => void;
    active?: boolean;
    disabled?: boolean;
    label: string;
    t: Translate;
    className?: string;
    children: ReactNode;
}) {
    return (
        <button
            type="button"
            aria-pressed={locked ? undefined : active}
            aria-label={locked ? `${label} — ${pct !== undefined && Number.isFinite(pct) ? t('earth.needPct', { pct, xp: fmt(xp) }) : t('workshop.needXp', { xp: fmt(xp) })}` : label}
            disabled={disabled}
            onClick={locked ? onLocked : onClick}
            className={`relative flex min-h-11 min-w-11 items-center gap-2 rounded-xl border px-2.5 py-2 text-left text-sm transition-colors disabled:opacity-50 ${
                locked
                    ? 'border-stone-300 bg-stone-100 text-stone-500 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-400'
                    : active
                      ? 'border-emerald-500 bg-emerald-50 font-semibold text-emerald-900 dark:bg-emerald-900/40 dark:text-emerald-100'
                      : 'border-stone-200 bg-white text-stone-800 hover:bg-stone-50 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100'
            } ${className}`}
        >
            {children}
            {locked ? (
                // In the corner, so the name keeps the whole width of a narrow button.
                <span className="absolute -right-1 -top-2">
                    <LockTag xp={xp} pct={pct} t={t} compact />
                </span>
            ) : null}
        </button>
    );
}

export { fmt as formatXp };
