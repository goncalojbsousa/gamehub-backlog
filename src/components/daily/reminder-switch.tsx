'use client';

/**
 * D4 · Daily-challenge reminder on/off. On by default; a device setting
 * (IndexedDB meta `reminderDisabled`), saved at once, so guests can turn it
 * off too. The banner itself offers the same "turn off" in one tap.
 */

import { useEffect, useId, useState } from 'react';
import { useLanguage } from '@/src/context/languageContext';

export async function setReminderDisabled(disabled: boolean): Promise<void> {
    const { setMeta } = await import('@/src/lib/player/record');
    await setMeta('reminderDisabled', disabled);
}

export function ReminderSwitch({ className = '' }: { className?: string }) {
    const { t } = useLanguage();
    const [on, setOn] = useState<boolean | null>(null);
    const labelId = useId();

    useEffect(() => {
        let alive = true;
        import('@/src/lib/player/record')
            .then(({ getMeta }) => getMeta<boolean>('reminderDisabled'))
            .then((disabled) => {
                if (alive) setOn(!disabled);
            })
            .catch(() => {
                if (alive) setOn(true);
            });
        return () => {
            alive = false;
        };
    }, []);

    const toggle = () => {
        if (on === null) return;
        const next = !on;
        setOn(next);
        void setReminderDisabled(!next).catch(() => setOn(!next));
    };

    return (
        <div className={`flex items-center justify-between gap-4 rounded-lg border border-border_detail bg-color_main p-4 ${className}`}>
            <div>
                <p id={labelId} className="text-sm font-semibold text-color_text">{t('reminder.label')}</p>
                <p className="mt-1 text-xs text-color_text_sec">{t('reminder.help')}</p>
            </div>
            <button
                type="button"
                role="switch"
                aria-checked={on ?? true}
                aria-labelledby={labelId}
                disabled={on === null}
                onClick={toggle}
                className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_accent ${
                    on ?? true ? 'bg-color_accent' : 'bg-gray-300'
                }`}
            >
                <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform duration-200 ${on ?? true ? 'translate-x-6' : 'translate-x-1'}`} />
            </button>
        </div>
    );
}
