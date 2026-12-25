'use client';

/**
 * S13 · `/me/time` for anyone, signed in or not (tester mục 3): a daily
 * goal in minutes the player sets for themself, kept on this device. It locks
 * nothing and nags no one; the page only shows today against it. The limits of
 * players under 18 are separate and stay as the server says.
 */

import { useCallback, useEffect, useState } from 'react';
import { useLanguage } from '@/src/context/languageContext';

const STORE = 'g9k:day-goal';
export const GOAL_CHOICES = [15, 30, 60, 90] as const;

/** The goal in minutes, or null when none is set. */
export function useDayGoal(): [number | null, (n: number | null) => void] {
    const [goal, setGoal] = useState<number | null>(null);
    useEffect(() => {
        try {
            const n = Number(localStorage.getItem(STORE));
            if ((GOAL_CHOICES as readonly number[]).includes(n)) setGoal(n);
        } catch {
            /* private mode: no goal kept */
        }
    }, []);
    const change = useCallback((n: number | null) => {
        setGoal(n);
        try {
            if (n === null) localStorage.removeItem(STORE);
            else localStorage.setItem(STORE, String(n));
        } catch {
            /* private mode: the goal holds for this visit */
        }
    }, []);
    return [goal, change];
}

export function DayGoal({ goal, onChange, played }: { goal: number | null; onChange: (n: number | null) => void; played: number }) {
    const { t } = useLanguage();
    const left = goal ? Math.max(0, goal - Math.round(played / 60_000)) : null;
    const chip = (on: boolean) =>
        `inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border px-3 text-sm font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_accent ${
            on ? 'border-color_accent bg-color_accent text-white dark:text-background' : 'border-border_detail bg-color_main text-color_text hover:border-color_accent'
        }`;
    return (
        <section aria-labelledby="time-goal" className="mt-6 rounded-lg border border-border_detail bg-color_sec p-4">
            <h2 id="time-goal" className="text-sm font-semibold uppercase tracking-wide text-color_text_sec">
                {t('s13.time.goalTitle')}
            </h2>
            <p className="mt-2 text-sm text-color_text">{goal ? (left ? t('s13.time.left', { n: left }) : t('s13.time.reached')) : t('s13.time.goalAsk')}</p>
            <div role="group" aria-label={t('s13.time.goalTitle')} className="mt-3 flex flex-wrap gap-2">
                {GOAL_CHOICES.map((n) => (
                    <button key={n} type="button" aria-pressed={goal === n} onClick={() => onChange(n)} className={chip(goal === n)}>
                        {t('time.minutes', { n })}
                    </button>
                ))}
                {goal ? (
                    <button type="button" onClick={() => onChange(null)} className={chip(false)}>
                        {t('s13.time.goalOff')}
                    </button>
                ) : null}
            </div>
            <p className="mt-3 text-xs text-color_text_sec">{t('s13.time.goalNote')}</p>
        </section>
    );
}
