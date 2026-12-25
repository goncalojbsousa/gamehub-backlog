'use client';

/**
 * D3 · What the play screen shows for the time guard:
 *  - warn: a small banner over the frame ("Còn 10 phút cho hôm nay");
 *  - hit: the break screen that replaces the game, with no "play more";
 *  - nudge (guests of unknown age, 60 minutes on): one quiet line from Chip;
 *    the game is not covered and not stopped (D3b, doc 50).
 */

import Link from '@/src/components/locale-link';
import { useLanguage } from '@/src/context/languageContext';
import type { GuardState } from './use-time-guard';

interface Props {
    state: GuardState;
    onDismissWarn: () => void;
    onDismissNudge: () => void;
}

export function TimeGuardPanel({ state, onDismissWarn, onDismissNudge }: Props) {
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

    if (state.kind === 'nudge') {
        return (
            <div
                role="status"
                data-testid="time-nudge"
                className="absolute inset-x-3 top-3 z-20 flex items-center justify-between gap-3 rounded-lg border border-border_detail bg-color_main/95 px-4 py-1 text-sm text-color_text shadow-md"
            >
                <span className="min-w-0">{t('time.nudge')}</span>
                <button type="button" onClick={onDismissNudge} className="inline-flex min-h-11 shrink-0 items-center rounded px-3 font-medium hover:bg-color_hover">
                    {t('time.ok')}
                </button>
            </div>
        );
    }

    return null;
}
