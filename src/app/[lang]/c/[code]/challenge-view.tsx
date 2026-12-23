'use client';

import { GameCover } from '@/src/components/play/game-cover';
import Link from '@/src/components/locale-link';
import { useRouter } from '@/src/lib/i18n/locale-router';
import { useEffect, useState } from 'react';
import { useLanguage } from '@/src/context/languageContext';
import { useOptionalPlayer } from '@/src/context/playerContext';
import { cardImageUrl, gameTitle } from '@/src/data/playcombo';
import { authHeaders } from '@/src/lib/player/sync';
import type { ShareView } from '@/src/lib/share/server';
import { beats, pointsToBeat } from '@/src/lib/share/compare';
import { playPath } from '@/src/data/own-game-paths';

type Attempt = { bestScore: number | null; rounds: number } | null;

export function ChallengeView({ link, game }: { link: ShareView | null; game: { id: string; title: string; image: string } | null }) {
    const { t, locale } = useLanguage();
    const router = useRouter();
    const player = useOptionalPlayer();
    const identity = player?.identity ?? null;
    const [attempt, setAttempt] = useState<Attempt>(null);
    const [own, setOwn] = useState(false);
    const [busy, setBusy] = useState(false);

    useEffect(() => {
        if (!link || !identity || identity.ephemeral) return;
        void player?.record({ kind: 'track', name: 'challenge_view', props: { code: link.code } });
        fetch(`/api/challenge/${link.code}`, { headers: authHeaders(identity), credentials: 'same-origin', cache: 'no-store' })
            .then((r) => (r.ok ? r.json() : null))
            .then((data: { attempt: Attempt } | null) => setAttempt(data?.attempt ?? null))
            .catch(() => undefined);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [link, identity]);

    if (!link || !game || link.score === null) {
        return (
            <div className="container mx-auto max-w-xl px-4 py-10 text-center">
                <p className="text-color_text">{t('landing.unknown')}</p>
                <Link href="/" className="mt-6 inline-block rounded-md bg-color_accent px-5 py-2.5 font-semibold text-white">
                    {t('landing.home')}
                </Link>
            </div>
        );
    }

    const name = link.nickname ?? t('challenge.friend');
    const fmt = (n: number) => n.toLocaleString(locale);
    const daysLeft = link.expiresAt ? Math.max(0, Math.ceil((new Date(link.expiresAt).getTime() - Date.now()) / 86_400_000)) : null;
    const playHref = `${playPath(game.id)}?c=${link.code}`;

    const accept = async () => {
        if (!identity || identity.ephemeral || busy) return;
        setBusy(true);
        try {
            await player?.flush(); // registers a first-time guest
            const res = await fetch(`/api/challenge/${link.code}/accept`, { method: 'POST', headers: authHeaders(identity), credentials: 'same-origin' });
            const data = res.ok ? ((await res.json()) as { own: boolean }) : null;
            if (data?.own) {
                setOwn(true);
                return;
            }
            void player?.record({ kind: 'track', name: 'challenge_accept', props: { code: link.code, gameSlug: game.id } });
            router.push(playHref);
        } finally {
            setBusy(false);
        }
    };

    return (
        <div className="container mx-auto max-w-xl px-4 py-6">
            <section aria-labelledby="challenge-title" className="overflow-hidden rounded-2xl border border-border_detail bg-color_sec shadow-lg">
                <div className="relative aspect-[16/9] bg-zinc-200 dark:bg-zinc-800">
                    {game.image ? (
                        <GameCover title={gameTitle(game, t)} src={cardImageUrl(game.image, 600)} className="absolute inset-0 h-full w-full object-cover" />
                    ) : null}
                </div>
                <div className="p-6">
                    <p className="text-xs font-semibold uppercase tracking-wide text-color_accent">{t('challenge.title')}</p>
                    <h1 id="challenge-title" className="mt-1 text-xl font-bold text-color_text sm:text-2xl">
                        {t('challenge.headline', { name, score: fmt(link.score), game: game.title })}
                    </h1>
                    {link.scoreOrder === 'ASC' ? <p className="mt-1 text-sm text-color_text_sec">{t('challenge.lowerBetter')}</p> : null}
                    {!link.expired && daysLeft !== null ? <p className="mt-2 text-sm text-color_text_sec">{t('challenge.daysLeft', { days: daysLeft })}</p> : null}

                    {attempt ? (
                        <div className="mt-4 rounded-lg bg-color_main p-3 text-sm text-color_text">
                            {attempt.bestScore !== null ? (
                                <>
                                    <p>{t('challenge.yourBest', { score: fmt(attempt.bestScore) })}</p>
                                    <p className="mt-1 font-semibold">
                                        {beats(link.scoreOrder, attempt.bestScore, link.score)
                                            ? link.nickname
                                                ? t('challenge.beaten', { name: link.nickname })
                                                : t('challenge.beatenAnon')
                                            : t('challenge.behind', { n: fmt(pointsToBeat(link.scoreOrder, attempt.bestScore, link.score)) })}
                                    </p>
                                </>
                            ) : (
                                <p>{t('challenge.accepted')}</p>
                            )}
                        </div>
                    ) : null}
                    {own ? <p className="mt-4 rounded-lg bg-color_main p-3 text-sm text-color_text">{t('challenge.own')}</p> : null}

                    <div className="mt-6 flex flex-wrap gap-3">
                        {link.expired ? (
                            <>
                                <p className="w-full text-sm text-color_text_sec">{t('challenge.expired')}</p>
                                <Link href={`${playPath(game.id)}`} className="rounded-md bg-color_accent px-5 py-2.5 font-semibold text-white">
                                    {t('challenge.playGame')}
                                </Link>
                            </>
                        ) : attempt ? (
                            <Link href={playHref} className="rounded-md bg-color_accent px-5 py-2.5 font-semibold text-white">
                                {t('daily.play')}
                            </Link>
                        ) : (
                            <button
                                type="button"
                                onClick={() => void accept()}
                                disabled={busy || !identity}
                                className="rounded-md bg-color_accent px-5 py-2.5 font-semibold text-white disabled:opacity-60"
                            >
                                {t('challenge.accept')}
                            </button>
                        )}
                    </div>
                </div>
            </section>
        </div>
    );
}
