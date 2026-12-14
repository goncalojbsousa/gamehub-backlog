'use client';

import { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { useLanguage } from '@/src/context/languageContext';
import { useUser } from '@/src/context/userContext';
import { FaFire } from 'react-icons/fa';

/**
 * XP / HP heads-up display.
 *
 * A compact strip that sits next to the navbar: level, XP progress bar, five
 * hearts and the streak. It reads `/api/gamification/me` once per mount and
 * refreshes every 60 s so a regenerated heart appears without a reload.
 *
 * HP is a *soft* budget: the HUD never disables anything, and at zero hearts it
 * shows a calm message rather than a warning.
 */

interface Snapshot {
    totalXp: number;
    level: number;
    hp: number;
    maxHp: number;
    currentStreak: number;
    xpIntoLevel: number;
    xpForNextLevel: number;
    progress: number;
}

function Hearts({ hp, maxHp }: { hp: number; maxHp: number }) {
    const hearts = [];
    for (let i = 0; i < maxHp; i++) {
        const filled = i < hp;
        hearts.push(
            <svg
                key={i}
                viewBox="0 0 24 24"
                className={`h-4 w-4 ${filled ? 'text-rose-500' : 'text-zinc-300 dark:text-zinc-600'}`}
                fill={filled ? 'currentColor' : 'none'}
                stroke="currentColor"
                strokeWidth={1.75}
                aria-hidden="true"
            >
                <path d="M12 21s-7.5-4.6-9.5-9.2C1.1 8.3 3 5 6.2 5c2 0 3.1 1.1 3.8 2.1C10.7 6.1 11.8 5 13.8 5 17 5 18.9 8.3 21.5 11.8 19.5 16.4 12 21 12 21z" />
            </svg>
        );
    }
    return <span className="flex items-center gap-0.5">{hearts}</span>;
}

export default function GamificationHud({ className = '' }: { className?: string }) {
    const { t } = useLanguage();
    const { isAuthenticated } = useUser();
    const [snap, setSnap] = useState<Snapshot | null>(null);

    const load = useCallback(async () => {
        try {
            const res = await fetch('/api/gamification/me', { credentials: 'same-origin' });
            if (!res.ok) return;
            const data = await res.json();
            setSnap({
                totalXp: data.totalXp ?? 0,
                level: data.level ?? 1,
                hp: data.hp ?? 5,
                maxHp: data.maxHp ?? 5,
                currentStreak: data.currentStreak ?? 0,
                xpIntoLevel: data.xpIntoLevel ?? 0,
                xpForNextLevel: data.xpForNextLevel ?? 25,
                progress: data.progress ?? 0,
            });
        } catch {
            /* best-effort */
        }
    }, []);

    useEffect(() => {
        if (!isAuthenticated) return;
        load();
        const id = setInterval(load, 60_000);
        // Status changes, reviews and arcade opens dispatch these after the
        // server has awarded (or charged) - the HUD re-reads straight away.
        const refresh = () => { load(); };
        window.addEventListener('game9k:status-changed', refresh);
        window.addEventListener('game9k:xp-awarded', refresh);
        return () => {
            clearInterval(id);
            window.removeEventListener('game9k:status-changed', refresh);
            window.removeEventListener('game9k:xp-awarded', refresh);
        };
    }, [isAuthenticated, load]);

    if (!isAuthenticated || !snap) return null;

    return (
        <Link
            href="/gamification"
            className={`group inline-flex items-center gap-3 rounded-full border border-border_detail bg-color_sec px-3 py-1.5 text-sm text-color_text transition-colors hover:bg-color_hover ${className}`}
            aria-label={t('gamif.title')}
        >
            <span className="flex items-center gap-1.5 font-semibold">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-color_accent/15 text-xs font-bold text-color_accent">
                    {snap.level}
                </span>
                <span className="hidden sm:inline">{t('gamif.hud.level')} {snap.level}</span>
            </span>
            <span className="hidden items-center gap-1.5 md:flex" title={t('gamif.hud.xp')}>
                <span className="h-1.5 w-16 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-700">
                    <span
                        className="block h-full rounded-full bg-color_accent transition-[width]"
                        style={{ width: `${Math.round(snap.progress * 100)}%` }}
                    />
                </span>
                <span className="text-xs text-color_text_sec">{snap.totalXp} XP</span>
            </span>
            <span title={t('gamif.hud.hp')}>
                <Hearts hp={snap.hp} maxHp={snap.maxHp} />
            </span>
            {snap.currentStreak > 0 && (
                <span
                    className="hidden text-xs text-color_text_sec lg:inline"
                    title={t('gamif.hud.streak')}
                >
                    <FaFire className="mr-1 inline text-orange-500" /> {snap.currentStreak}
                </span>
            )}
        </Link>
    );
}
