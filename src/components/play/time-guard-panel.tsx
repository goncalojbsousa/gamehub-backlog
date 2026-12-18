'use client';

/**
 * D3 · What the play screen shows for the time guard:
 *  - warn: a small banner over the frame ("Còn 10 phút cho hôm nay");
 *  - hit: the break screen that replaces the game, with no "play more";
 *  - break (guests): a skippable reminder over the game.
 */

import Link from 'next/link';
import { useLanguage } from '@/src/context/languageContext';
import type { GuardState } from './use-time-guard';

interface Props {
    state: GuardState;
    onDismissWarn: () => void;
    onSkipBreak: () => void;
}

export function TimeGuardPanel({ state, onDismissWarn, onSkipBreak }: Props) {
    const { t } = useLanguage();

    if (state.kind === 'warn') {
        const minutes = Math.max(1, Math.ceil(state.leftMs / 60_000));
        return (
            <div role="status" className="absolute inset-x-3 top-3 z-20 flex items-center justify-between gap-3 rounded-lg bg-amber-100 px-4 py-2 text-sm font-medium text-amber-900 shadow-lg">
                <span>{t(state.scope === 'game' ? 'time.warnGame' : 'time.warnDay', { minutes })}</span>
                <button type="button" onClick={onDismissWarn} className="rounded px-2 py-1 hover:bg-amber-200" aria-label={t('time.ok')}>
                    {t('time.ok')}
                </button>
            </div>
        );
    }

    if (state.kind === 'hit') {
        const key = state.scope === 'age' ? 'time.ageBlocked' : state.scope === 'game' ? 'time.hitGame' : 'time.hitDay';
        return (
            <div role="alert" className="flex min-h-[420px] flex-col items-center justify-center gap-4 p-10 text-center">
                <div aria-hidden className="text-5xl">🌙</div>
                <h2 className="text-xl font-bold text-color_text">{t(state.scope === 'age' ? 'time.ageTitle' : 'time.hitTitle', { age: state.age ?? 18 })}</h2>
                <p className="max-w-md text-sm text-color_text_sec">{t(key, { minutes: state.dayMinutes ?? 180 })}</p>
                <div className="flex flex-wrap justify-center gap-3">
                    <Link href="/me/time" className="inline-flex min-h-11 items-center rounded-lg bg-color_accent px-4 text-sm font-semibold text-white dark:text-background hover:opacity-90">
                        {t('time.seeToday')}
                    </Link>
                    <Link href="/" className="inline-flex min-h-11 items-center rounded-lg border border-border_detail px-4 text-sm font-medium text-color_text hover:bg-color_hover">
                        {t('signIn.backHome')}
                    </Link>
                </div>
            </div>
        );
    }

    if (state.kind === 'break') {
        return (
            <div role="dialog" aria-modal="false" aria-labelledby="break-title" className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-4 bg-color_main/95 p-8 text-center">
                <div aria-hidden className="text-5xl">☕</div>
                <h2 id="break-title" className="text-xl font-bold text-color_text">{t('time.breakTitle')}</h2>
                <p className="max-w-md text-sm text-color_text_sec">{t('time.breakText')}</p>
                {/* Outline, not the bright primary: the break is the point, carrying on is the quiet option. */}
                <button type="button" onClick={onSkipBreak} className="inline-flex min-h-11 items-center rounded-lg border border-border_detail px-4 text-sm font-medium text-color_text hover:bg-color_hover">
                    {t('time.breakContinue')}
                </button>
            </div>
        );
    }

    return null;
}
