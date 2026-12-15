'use client';

/**
 * A8 confirmation: right after a sign-in linked this device, say how much of
 * the guest's play went into the account ("Đã lưu N lượt chơi vào tài khoản").
 */

import { useEffect } from 'react';
import { useOptionalPlayer } from '@/src/context/playerContext';
import { useLanguage } from '@/src/context/languageContext';

const VISIBLE_MS = 6000;

export function SignInSavedToast() {
    const player = useOptionalPlayer();
    const { t } = useLanguage();
    const summary = player?.signInSummary ?? null;
    const clear = player?.clearSignInSummary;

    useEffect(() => {
        if (!summary || !clear) return;
        const timer = window.setTimeout(clear, VISIBLE_MS);
        return () => window.clearTimeout(timer);
    }, [summary, clear]);

    if (!summary) return null;
    return (
        <div
            role="status"
            className="fixed bottom-4 left-1/2 z-50 -translate-x-1/2 rounded-xl bg-color_reverse px-5 py-3 text-sm font-medium text-color_main shadow-xl"
        >
            {summary.rounds > 0 ? t('save.done', { count: summary.rounds }) : t('save.doneNoRounds')}
        </div>
    );
}
