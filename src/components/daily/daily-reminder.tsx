'use client';

/**
 * B3 · In-app reminder: from 19:00 Vietnam time, a player who has not played
 * today sees one quiet banner. No email, no push (phase 2). "Ẩn" hides it for
 * the rest of the day; meta `reminderDisabled` turns it off: "Tắt nhắc" here
 * or the switch in /daily and /user/settings (D4).
 */

import Link from '@/src/components/locale-link';
import { usePathname } from '@/src/lib/i18n/locale-router';
import { useEffect, useState } from 'react';
import { useLanguage } from '@/src/context/languageContext';
import { useOptionalPlayer } from '@/src/context/playerContext';
import { vnDay } from '@/src/lib/player/ids';

export const REMINDER_HOUR = 19;
const CHECK_EVERY_MS = 5 * 60_000;

const hourFormatter = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', hourCycle: 'h23', timeZone: 'Asia/Ho_Chi_Minh' });

export function vnHour(date: Date = new Date()): number {
    return Number(hourFormatter.format(date));
}

/** Pages where the banner would interrupt or repeat what is on screen. */
function quietPath(pathname: string | null): boolean {
    return !pathname || pathname.startsWith('/play/') || pathname.startsWith('/s/') || pathname.startsWith('/c/') || pathname === '/daily' || pathname === '/chip' || pathname === '/chip/station' || pathname.startsWith('/admin') || pathname.startsWith('/auth');
}

export function DailyReminder() {
    const { t } = useLanguage();
    const player = useOptionalPlayer();
    const pathname = usePathname();
    const [now, setNow] = useState<Date | null>(null);
    const [hidden, setHidden] = useState(true);
    const identity = player?.identity ?? null;
    const progress = player?.progress ?? null;

    useEffect(() => {
        setNow(new Date());
        const timer = window.setInterval(() => setNow(new Date()), CHECK_EVERY_MS);
        return () => window.clearInterval(timer);
    }, []);

    const today = now ? vnDay(now) : null;

    useEffect(() => {
        if (!today || !identity || identity.ephemeral) return;
        let cancelled = false;
        (async () => {
            const { getMeta } = await import('@/src/lib/player/record');
            const [disabled, dismissedOn] = await Promise.all([getMeta<boolean>('reminderDisabled'), getMeta<string>('reminderDismissedOn')]);
            if (!cancelled) setHidden(Boolean(disabled) || dismissedOn === today);
        })().catch(() => undefined);
        return () => {
            cancelled = true;
        };
    }, [today, identity]);

    // An answer without `today` says nothing about whether the player has played: no banner.
    if (!now || !today || hidden || !progress?.today || quietPath(pathname)) return null;
    if (vnHour(now) < REMINDER_HOUR) return null;
    const playedToday = progress.today.day === today && (progress.today.rounds > 0 || progress.today.playMs > 0);
    if (playedToday || progress.lastActiveDay === today) return null;

    const dismiss = () => {
        setHidden(true);
        void import('@/src/lib/player/record').then(({ setMeta }) => setMeta('reminderDismissedOn', today)).catch(() => undefined);
        void player?.record({ kind: 'track', name: 'reminder_dismiss', props: { streak: progress.currentStreak } });
    };

    const turnOff = () => {
        setHidden(true);
        void import('@/src/components/daily/reminder-switch').then(({ setReminderDisabled }) => setReminderDisabled(true)).catch(() => undefined);
        void player?.record({ kind: 'track', name: 'reminder_off', props: { streak: progress.currentStreak } });
    };

    return (
        <div
            role="status"
            data-corner-busy=""
            className="fixed inset-x-0 bottom-0 z-40 border-t border-border_detail bg-color_sec/95 px-4 py-3 shadow-lg backdrop-blur sm:bottom-4 sm:left-1/2 sm:right-auto sm:w-[min(36rem,calc(100%-2rem))] sm:-translate-x-1/2 sm:rounded-xl sm:border"
        >
            <div className="flex flex-wrap items-center gap-3">
                <p className="min-w-0 flex-1 text-sm text-color_text">
                    {progress.currentStreak > 0 ? t('daily.reminder', { days: progress.currentStreak }) : t('daily.reminderStart')}
                </p>
                <Link
                    href="/daily"
                    onClick={() => void player?.record({ kind: 'track', name: 'reminder_open', props: { streak: progress.currentStreak } })}
                    className="rounded-md bg-color_accent px-3 py-1.5 text-sm font-semibold text-white hover:opacity-90"
                >
                    {t('daily.open')}
                </Link>
                <button type="button" onClick={dismiss} className="rounded-md px-2 py-1.5 text-sm text-color_text_sec hover:bg-color_hover">
                    {t('daily.dismiss')}
                </button>
                <button type="button" onClick={turnOff} className="rounded-md px-2 py-1.5 text-sm text-color_text_sec hover:bg-color_hover">
                    {t('reminder.off')}
                </button>
            </div>
        </div>
    );
}
