'use client';

import Link from '@/src/components/locale-link';
import { useRouter } from '@/src/lib/i18n/locale-router';
import { useEffect, useRef } from 'react';
import { useLanguage } from '@/src/context/languageContext';
import { useOptionalPlayer } from '@/src/context/playerContext';
import { authHeaders } from '@/src/lib/player/sync';

/** Longest the visitor waits for the visit to be recorded before moving on. */
const MAX_WAIT_MS = 4000;

export function ShareLanding({ code, known, target, gameTitle, journey = false }: { code: string; known: boolean; target: string; gameTitle: string | null; journey?: boolean }) {
    const { t } = useLanguage();
    const router = useRouter();
    const player = useOptionalPlayer();
    const identity = player?.identity ?? null;
    const done = useRef(false);
    const sent = useRef(false);

    const go = () => {
        if (done.current) return;
        done.current = true;
        router.replace(target);
    };

    useEffect(() => {
        if (!known) return;
        const timer = window.setTimeout(go, MAX_WAIT_MS);
        return () => window.clearTimeout(timer);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [known]);

    useEffect(() => {
        if (!known || !identity || sent.current) return;
        sent.current = true;
        (async () => {
            // The UUID is made on this page if the browser had none; flushing
            // registers it, so even a first-time visitor is counted.
            await player?.flush();
            const headers = identity.kind === 'ephemeral' ? undefined : authHeaders(identity);
            const res = await fetch(`/api/share/${code}/visit`, { method: 'POST', headers, credentials: 'same-origin' }).catch(() => null);
            const outcome = res?.ok ? ((await res.json()) as { outcome: string }).outcome : 'error';
            void player?.record({ kind: 'track', name: 'share_open', props: { code, outcome } });
        })().finally(go);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [identity, known]);

    return (
        <main className="flex min-h-screen items-center justify-center bg-background px-4">
            <div className="max-w-sm text-center">
                <p className="text-2xl font-bold text-color_text">
                    GAME<span className="text-color_accent">9K</span>
                </p>
                {known ? (
                    <>
                        <p className="mt-4 text-color_text" role="status">
                            {journey ? t('j3.share.opening') : gameTitle ? t('landing.opening', { game: gameTitle }) : t('landing.openingHome')}
                        </p>
                        <Link href={target} className="mt-6 inline-block rounded-md bg-color_accent px-5 py-2.5 font-semibold text-white">
                            {t('landing.open')}
                        </Link>
                    </>
                ) : (
                    <>
                        <p className="mt-4 text-color_text">{t('landing.unknown')}</p>
                        <Link href="/" className="mt-6 inline-block rounded-md bg-color_accent px-5 py-2.5 font-semibold text-white">
                            {t('landing.home')}
                        </Link>
                    </>
                )}
            </div>
        </main>
    );
}
