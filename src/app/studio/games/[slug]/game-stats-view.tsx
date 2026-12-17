'use client';

/**
 * E2 · `/studio/games/[slug]`: a studio's own game during and after its
 * 14-day trial. Each figure sits next to the median of its category (never
 * another game's own number), plus the trial clock and the shelf suggestion.
 */

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { useLanguage } from '@/src/context/languageContext';
import type { TranslationKey } from '@/src/constants/translations';
import type { GameStats } from '@/src/lib/studio/stats';
import { StudioGate, api, card } from '../../studio-shared';

export function GameStatsView({ slug }: { slug: string }) {
    const { t, locale } = useLanguage();
    const { status } = useSession();
    const [stats, setStats] = useState<GameStats | null>(null);
    const [state, setState] = useState<'loading' | 'ok' | 'age' | 'missing' | 'error'>('loading');

    useEffect(() => {
        if (status !== 'authenticated') return;
        void api<GameStats & { error?: string }>(`/api/studio/games/${encodeURIComponent(slug)}`).then((r) => {
            if (r.ok) {
                setStats(r.data);
                setState('ok');
            } else setState(r.status === 403 && r.data.error === 'age' ? 'age' : r.status === 404 ? 'missing' : 'error');
        });
    }, [status, slug]);

    if (status === 'loading') return null;
    const back = (
        <Link href="/studio" className="text-sm text-color_text_sec hover:underline">
            ← {t('studio.title')}
        </Link>
    );
    if (status !== 'authenticated' || state === 'age') {
        return (
            <div className="container mx-auto max-w-3xl px-4 py-6">
                {back}
                <StudioGate kind={state === 'age' ? 'age' : 'signin'} next={`/studio/games/${slug}`} />
            </div>
        );
    }
    if (state !== 'ok' || !stats) {
        return (
            <div className="container mx-auto max-w-3xl px-4 py-6">
                {back}
                {state !== 'loading' && <p className={`${card} mt-6 text-color_text`}>{t(state === 'missing' ? 'studio.err.missing' : 'studio.err.generic')}</p>}
            </div>
        );
    }

    const date = (iso: string) => new Date(iso).toLocaleDateString(locale, { day: '2-digit', month: '2-digit', year: 'numeric' });
    const num = (v: number | null, key: string) =>
        v == null ? '—' : `${v.toLocaleString(locale, { maximumFractionDigits: 1 })}${key.endsWith('Pct') ? '%' : ''}`;
    const start = new Date(stats.game.trialStartedAt).getTime();
    const end = new Date(stats.game.trialEndsAt).getTime();
    const total = Math.round((end - start) / 86_400_000);
    const day = Math.min(total, Math.max(1, Math.ceil((Date.now() - start) / 86_400_000)));

    return (
        <div className="container mx-auto max-w-3xl px-4 py-6">
            {back}
            <div className="mt-3 flex items-center gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {stats.game.image && <img src={stats.game.image} alt="" width={56} height={56} className="h-14 w-14 rounded-lg object-cover" />}
                <div>
                    <h1 className="text-2xl font-bold text-color_text sm:text-3xl">{stats.game.title}</h1>
                    <p className="text-sm text-color_text_sec">
                        {t(`play.category.${stats.game.category}` as TranslationKey)} · {t(`cur.shelf.${stats.game.shelf}` as TranslationKey)}
                    </p>
                </div>
            </div>

            <section className={`${card} mt-6`} aria-labelledby="trial-title">
                <h2 id="trial-title" className="font-semibold text-color_text">
                    {t('sg.trialTitle')}
                </h2>
                <p className="mt-1 text-sm text-color_text">
                    {stats.advice === 'running'
                        ? t('sg.trialDay', { day, total, end: date(stats.game.trialEndsAt) })
                        : t('sg.trialEnded', { end: date(stats.game.trialEndsAt) })}
                </p>
                <p className="mt-2 text-sm text-color_text">
                    <span className="font-semibold">Q: </span>
                    {stats.q ?? '—'} · {t(`sg.advice.${stats.advice}` as TranslationKey)}
                </p>
                <p className="mt-2 text-xs text-color_text_sec">{t('sg.adviceRule')}</p>
            </section>

            <h2 className="mt-8 text-lg font-semibold text-color_text">{t('sg.numbersTitle', { from: date(`${stats.from}T12:00:00Z`), to: date(`${stats.to}T12:00:00Z`) })}</h2>
            <ul className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {stats.metrics.map((m) => {
                    // Every figure here is better when higher.
                    const cmp = m.value == null || m.median == null || m.value === m.median ? null : m.value > m.median ? 'above' : 'below';
                    return (
                        <li key={m.key} className={card}>
                            <p className="text-sm text-color_text_sec">{t(`sg.m.${m.key}` as TranslationKey)}</p>
                            <p className="mt-1 text-2xl font-bold tabular-nums text-color_text">{num(m.value, m.key)}</p>
                            <p className="mt-1 text-xs text-color_text_sec">
                                {t('sg.median')}: <span className="tabular-nums">{num(m.median, m.key)}</span>
                                {cmp && <> · {t(cmp === 'above' ? 'sg.above' : 'sg.below')}</>}
                            </p>
                        </li>
                    );
                })}
            </ul>
            <p className="mt-3 text-xs text-color_text_sec">{t('sg.playFit')}</p>
            <p className="mt-1 text-xs text-color_text_sec">{t('sg.privacy')}</p>
        </div>
    );
}
