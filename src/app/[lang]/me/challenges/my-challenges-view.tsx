'use client';

import Link from '@/src/components/locale-link';
import { useEffect, useState } from 'react';
import { useLanguage } from '@/src/context/languageContext';
import { useOptionalPlayer } from '@/src/context/playerContext';
import { authHeaders } from '@/src/lib/player/sync';
import { beats } from '@/src/lib/share/compare';
import type { MyChallenges } from '@/src/lib/share/server';
import type { OwnGameCard } from '@/src/data/own-game-paths';
import { ChallengeSample, ChallengeStart } from './challenge-preview';

type WithTitle<T> = T & { title: string };
type Data = { sent: WithTitle<MyChallenges['sent'][number]>[]; taken: WithTitle<MyChallenges['taken'][number]>[]; account: boolean };

export function MyChallengesView({ games }: { games: readonly OwnGameCard[] }) {
    const { t, locale } = useLanguage();
    const player = useOptionalPlayer();
    const identity = player?.identity ?? null;
    const [data, setData] = useState<Data | null>(null);
    const [done, setDone] = useState(false);

    useEffect(() => {
        if (!identity || identity.ephemeral) return;
        fetch('/api/challenge/mine', { headers: authHeaders(identity), credentials: 'same-origin', cache: 'no-store' })
            .then((r) => (r.ok ? r.json() : null))
            .then(setData)
            .catch(() => undefined)
            .finally(() => setDone(true));
    }, [identity]);
    // Nothing to show (no challenges yet, a private window, or the list did not
    // load): the page still points at a game to start one from.
    const empty = (done || !identity || identity.ephemeral) && (!data || (data.sent.length === 0 && data.taken.length === 0));

    const fmt = (n: number) => n.toLocaleString(locale);
    const expired = (at: string | null) => Boolean(at && new Date(at).getTime() < Date.now());
    const row = 'flex items-center justify-between gap-3 border-b border-border_detail py-3 last:border-0';

    return (
        <div className="mx-auto w-full max-w-[1680px] px-4 py-6 lg:px-6 2xl:px-8">
            <h1 className="text-2xl font-bold text-color_text sm:text-3xl">{t('mych.title')}</h1>
            {data && !data.account ? <p className="mt-2 text-sm text-color_text_sec">{t('mych.guestNote')}</p> : null}
            {empty ? <p className="mt-2 text-sm text-color_text_sec">{t('mych.empty')}</p> : null}
            {/* S13 · Never a blank page: three steps and a game to start from, a sample beside them. */}
            <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start lg:gap-x-5 xl:grid-cols-[minmax(0,1fr)_24rem] 2xl:grid-cols-[minmax(0,1fr)_26rem]">
                <div className="min-w-0">
                    {empty ? (
                        <div className="mt-6">
                            <ChallengeStart games={games} />
                        </div>
                    ) : null}

                    {data && data.sent.length > 0 ? (
                        <section aria-labelledby="mych-sent" className="mt-6 rounded-lg border border-border_detail bg-color_sec px-4">
                            <h2 id="mych-sent" className="pt-4 text-sm font-semibold uppercase tracking-wide text-color_text_sec">
                                {t('mych.sent')}
                            </h2>
                            <ul>
                                {data.sent.map((c) => (
                                    <li key={c.code} className={row}>
                                        <div className="min-w-0">
                                            <p className="truncate font-medium text-color_text">
                                                {c.title} · {fmt(c.score)}
                                            </p>
                                            <p className="text-xs text-color_text_sec">
                                                {expired(c.expiresAt) ? `${t('mych.expired')} · ` : ''}
                                                {t('mych.stats', { n: c.takers, b: c.beatenBy })}
                                            </p>
                                        </div>
                                        <Link href={`/c/${c.code}`} className="shrink-0 text-sm font-medium text-color_accent hover:underline">
                                            {t('mych.open')}
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </section>
                    ) : null}

                    {data && data.taken.length > 0 ? (
                        <section aria-labelledby="mych-taken" className="mt-6 rounded-lg border border-border_detail bg-color_sec px-4">
                            <h2 id="mych-taken" className="pt-4 text-sm font-semibold uppercase tracking-wide text-color_text_sec">
                                {t('mych.taken')}
                            </h2>
                            <ul>
                                {data.taken.map((c) => {
                                    const won = c.myBest !== null && beats(c.scoreOrder, c.myBest, c.score);
                                    return (
                                        <li key={c.code} className={row}>
                                            <div className="min-w-0">
                                                <p className="truncate font-medium text-color_text">
                                                    {c.title} · {t('challenge.target', { score: fmt(c.score) })}
                                                </p>
                                                <p className={`text-xs ${won ? 'text-color_success' : 'text-color_text_sec'}`}>
                                                    {expired(c.expiresAt) ? `${t('mych.expired')} · ` : ''}
                                                    {c.myBest === null
                                                        ? t('mych.notPlayed')
                                                        : won
                                                          ? `${t('challenge.yourBest', { score: fmt(c.myBest) })} ✓`
                                                          : t('challenge.yourBest', { score: fmt(c.myBest) })}
                                                </p>
                                            </div>
                                            <Link href={`/c/${c.code}`} className="shrink-0 text-sm font-medium text-color_accent hover:underline">
                                                {t('mych.open')}
                                            </Link>
                                        </li>
                                    );
                                })}
                            </ul>
                        </section>
                    ) : null}
                </div>
                <aside className="mt-6 grid min-w-0 gap-4 lg:mt-6">
                    {empty ? <ChallengeSample signIn={identity?.kind !== 'account'} /> : <ChallengeStart games={games} />}
                </aside>
            </div>
        </div>
    );
}
