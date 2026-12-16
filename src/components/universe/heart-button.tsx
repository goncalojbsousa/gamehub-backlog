'use client';

/**
 * Thả tim (N10): 3 a week, one per planet, never to your own group. No countdown, no
 * "use it or lose it": when the hearts are used up the button just says when they come back.
 */

import { useState } from 'react';
import { FaHeart, FaRegHeart } from 'react-icons/fa';
import { useLanguage } from '@/src/context/languageContext';
import { api, primary, secondary, useUniverseError } from './shared';

export interface HeartState {
    id: string;
    mine: boolean;
    hearted: boolean;
}

export function HeartButton({
    planet,
    heartsLeft,
    onGiven,
    wide = false,
}: {
    planet: HeartState;
    heartsLeft: number;
    onGiven: (heartsLeft: number, hearts: number) => void;
    wide?: boolean;
}) {
    const { t } = useLanguage();
    const errorText = useUniverseError();
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const width = wide ? 'w-full' : 'flex-1';

    if (planet.mine) return <p className={`${secondary} ${width} cursor-default`}>{t('universe.own')}</p>;
    if (planet.hearted) {
        return (
            <p className={`${secondary} ${width} cursor-default gap-2 text-rose-600`}>
                <FaHeart aria-hidden /> {t('universe.hearted')}
            </p>
        );
    }
    if (heartsLeft <= 0) return <p className={`${secondary} ${width} cursor-default`}>{t('universe.noHearts')}</p>;

    const give = async () => {
        setBusy(true);
        setError(null);
        const r = await api<{ heartsLeft: number; hearts: number }>('/api/universe/hearts', { method: 'POST', body: JSON.stringify({ groupId: planet.id }) });
        setBusy(false);
        if (r.ok) onGiven(r.data.heartsLeft, r.data.hearts);
        else setError(errorText(r.data.code));
    };

    return (
        <span className={`${width} flex flex-col`}>
            <button type="button" onClick={give} disabled={busy} className={`${wide ? primary : secondary} w-full gap-2 whitespace-nowrap px-3`}>
                <FaRegHeart aria-hidden /> {t('universe.heartLeft', { n: heartsLeft })}
            </button>
            {error ? <span role="alert" className="mt-1 text-center text-xs text-rose-600">{error}</span> : null}
        </span>
    );
}
