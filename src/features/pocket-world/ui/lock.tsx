/*
 * SPDX-License-Identifier: Apache-2.0
 * Game9K port of the 3D Pocket World Terrarium UI (xuankhanh1612/3DPocketWorldTerrarium @ 03659cc).
 * A padlock and the group XP it needs, shown next to every menu, tool and item still locked.
 */

'use client';

import type { ReactNode } from 'react';
import type { Translate } from './labels';

const fmt = (n: number) => n.toLocaleString('vi-VN');

/** "🔒 1.200 XP" next to a locked entry. */
export function LockTag({ xp, t, compact = false }: { xp: number; t: Translate; compact?: boolean }) {
    return (
        <span className="inline-flex flex-none items-center gap-0.5 rounded-full bg-stone-900/80 px-1.5 py-0.5 text-[11px] font-semibold leading-none text-amber-200">
            <span aria-hidden="true">🔒</span>
            <span>{compact ? `${fmt(xp)}` : t('workshop.needXp', { xp: fmt(xp) })}</span>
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
            aria-label={locked ? `${label} — ${t('workshop.needXp', { xp: fmt(xp) })}` : label}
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
            {locked ? <LockTag xp={xp} t={t} compact /> : null}
        </button>
    );
}

export { fmt as formatXp };
