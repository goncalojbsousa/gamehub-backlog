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
        <span className="inline-flex flex-none items-center gap-0.5 rounded-full bg-terra-tip/90 px-1.5 py-0.5 text-[11px] font-semibold leading-none text-terra-gold ring-1 ring-black/10">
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
                    ? 'border-terra-line bg-terra-sunk text-terra-mute'
                    : active
                      ? 'border-terra-moss bg-terra-moss-soft font-semibold text-terra-moss-ink'
                      : 'border-terra-line bg-terra-raised text-terra-ink hover:bg-terra-sunk'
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
