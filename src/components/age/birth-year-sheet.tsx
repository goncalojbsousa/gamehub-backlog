'use client';

/**
 * D3 · Birth-year sheet, asked once right after the first sign-in.
 *
 * It has no close button besides "Xác nhận": an account cannot play on
 * without answering (Nghị định 147). Only the year is asked. Analytics get
 * the age bucket, never the year.
 */

import { useEffect, useMemo, useRef, useState } from 'react';
import { usePathname } from '@/src/lib/i18n/locale-router';
import { useLanguage } from '@/src/context/languageContext';
import { useOptionalPlayer } from '@/src/context/playerContext';
import { ageBucket, isMinor, pickerYears } from '@/src/lib/player/age';

/** Pages where the sheet waits (sign-in round-trip, admin, legal pages). */
function quietPath(pathname: string | null): boolean {
    return !pathname || pathname.startsWith('/auth') || pathname.startsWith('/admin') || pathname.startsWith('/privacy') || pathname.startsWith('/terms');
}

export function BirthYearSheet() {
    const { t } = useLanguage();
    const player = useOptionalPlayer();
    const pathname = usePathname();
    const years = useMemo(() => pickerYears(), []);
    const [year, setYear] = useState<string>('');
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [done, setDone] = useState(false);
    const viewed = useRef(false);
    const selectRef = useRef<HTMLSelectElement>(null);

    const needs = Boolean(
        player?.identity?.kind === 'account' && player.progress?.age?.needsBirthYear && !done && !quietPath(pathname)
    );

    useEffect(() => {
        if (!needs) return;
        selectRef.current?.focus();
        if (!viewed.current) {
            viewed.current = true;
            void player?.record({ kind: 'track', name: 'age_gate_view', props: {} });
        }
    }, [needs, player]);

    if (!needs || !player) return null;

    const submit = async () => {
        const value = Number(year);
        if (!value) return;
        setBusy(true);
        setError(null);
        try {
            const res = await fetch('/api/player/birth-year', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'same-origin',
                body: JSON.stringify({ birthYear: value }),
            });
            if (!res.ok) throw new Error(String(res.status));
            void player.record({ kind: 'track', name: 'age_gate_submit', props: { bucket: ageBucket(value) } });
            setDone(true);
            await player.refresh();
        } catch {
            setError(t('age.failed'));
        } finally {
            setBusy(false);
        }
    };

    const minorPicked = year !== '' && isMinor(Number(year));

    return (
        <div className="fixed inset-0 z-[60] flex items-end justify-center bg-black/60 sm:items-center" role="presentation">
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="age-title"
                className="w-full max-w-md rounded-t-2xl border border-border_detail bg-color_sec p-6 shadow-2xl sm:rounded-2xl"
            >
                <h2 id="age-title" className="text-xl font-bold text-color_text">{t('age.title')}</h2>
                <p className="mt-2 text-sm text-color_text_sec">{t('age.why')}</p>
                <label htmlFor="age-year" className="mt-5 block text-sm font-medium text-color_text">{t('age.yearLabel')}</label>
                <select
                    id="age-year"
                    ref={selectRef}
                    value={year}
                    onChange={(e) => setYear(e.target.value)}
                    className="mt-2 w-full rounded-lg border border-border_detail bg-color_main px-3 py-3 text-base text-color_text"
                >
                    <option value="" disabled>{t('age.pick')}</option>
                    {years.map((y) => (
                        <option key={y} value={y}>{y}</option>
                    ))}
                </select>
                {minorPicked ? <p className="mt-3 text-sm text-color_text_sec">{t('age.minorNote')}</p> : null}
                {error ? <p role="alert" className="mt-3 text-sm text-red-600">{error}</p> : null}
                <button
                    type="button"
                    disabled={!year || busy}
                    onClick={() => void submit()}
                    className="mt-5 w-full rounded-xl bg-color_accent px-6 py-3 text-base font-semibold text-white dark:text-background hover:opacity-90 disabled:opacity-50"
                >
                    {t('age.confirm')}
                </button>
                <p className="mt-3 text-xs text-color_text_sec">{t('age.changeRule')}</p>
            </div>
        </div>
    );
}
