'use client';

/**
 * Bầu trời hành tinh xa on /journey: the way in, with the small challenges this player has done on
 * this device (the same state the sky page keeps, src/lib/exo/sky.ts). Light: no planet data,
 * no three.js here.
 */

import Link from '@/src/components/locale-link';
import { useEffect, useState } from 'react';
import { useLanguage } from '@/src/context/languageContext';
import { useOptionalPlayer } from '@/src/context/playerContext';
import { getMeta } from '@/src/lib/player/record';
import { CHALLENGES, challengeKey, cleanChallenges } from '@/src/lib/exo/sky';

export function ExoSkyJourneyCard() {
    const { t } = useLanguage();
    const playerId = useOptionalPlayer()?.identity?.playerId ?? null;
    const [done, setDone] = useState(0);

    useEffect(() => {
        if (!playerId) return;
        let live = true;
        getMeta<unknown>(challengeKey(playerId))
            .then((raw) => live && setDone(cleanChallenges(raw).done.length))
            .catch(() => undefined);
        return () => {
            live = false;
        };
    }, [playerId]);

    return (
        <section aria-labelledby="jr-exo" className="relative overflow-hidden rounded-lg border border-slate-700/60 bg-[#050817] p-4 text-slate-100">
            <div
                aria-hidden
                className="absolute inset-0"
                style={{ background: 'radial-gradient(50% 60% at 85% 20%, rgba(79,70,229,0.35), transparent 70%), radial-gradient(40% 50% at 10% 90%, rgba(14,165,233,0.22), transparent 70%)' }}
            />
            <div className="relative flex items-center gap-3">
                <span aria-hidden className="flex h-12 w-12 flex-none items-center justify-center rounded-full bg-[radial-gradient(circle_at_35%_30%,#fde68a,#e0a96d_45%,#5b3a1e)] shadow-[0_0_24px_rgba(224,169,109,0.45)]" />
                <div className="min-w-0 flex-1">
                    <h2 id="jr-exo" className="font-semibold">
                        {t('exo.card.title')}
                    </h2>
                    <p className="text-sm text-slate-300">{t('exo.next.body')}</p>
                    <p className="mt-1 text-xs tabular-nums text-sky-300">{t('exo.card.progress', { n: done, total: CHALLENGES.length })}</p>
                </div>
            </div>
            <Link
                href="/journey/sky"
                prefetch={false}
                className="relative mt-3 inline-flex min-h-11 items-center rounded-full border border-sky-300/60 bg-sky-400/10 px-4 text-sm font-semibold text-sky-100 hover:bg-sky-400/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-300"
            >
                {t('exo.card.open')} →
            </Link>
        </section>
    );
}
