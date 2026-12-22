'use client';

/**
 * E2 · `/studio/games/[slug]`: a studio's own game during and after its
 * 14-day trial. Each figure sits next to the median of its category (never
 * another game's own number), plus the trial clock and the shelf suggestion.
 */

import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { useLanguage } from '@/src/context/languageContext';
import type { TranslationKey } from '@/src/constants/translations';
import type { GameStats } from '@/src/lib/studio/stats';
import { StudioGate, api, card } from '../../studio-shared';
import { Bar, Cover, Hero, Icon, Wrap, ui } from '@/src/components/studio-ui';
import Link from '@/src/components/locale-link';
import dynamic from 'next/dynamic';
import { useDossierCopy } from './dossier/copy';

// G7 · notes for players (doc 55): below the numbers, loaded after them.
const GameDevlog = dynamic(() => import('./game-devlog').then((m) => m.GameDevlog));

export function GameStatsView({ slug }: { slug: string }) {
    const { t, locale } = useLanguage();
    const dossier = useDossierCopy();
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
    const back = { href: '/studio', label: t('studio.title') };
    if (status !== 'authenticated' || state === 'age') {
        return (
            <>
                <Hero back={back} title={t('sg.trialTitle')} size="md" overlap />
                <Wrap className="-mt-14 pb-16 sm:-mt-16">
                    <StudioGate kind={state === 'age' ? 'age' : 'signin'} next={`/studio/games/${slug}`} />
                </Wrap>
            </>
        );
    }
    if (state !== 'ok' || !stats) {
        return (
            <>
                <Hero back={back} title={t('sg.trialTitle')} size="md" overlap />
                <Wrap className="-mt-14 pb-16 sm:-mt-16">
                    {state === 'loading' ? (
                        <div aria-hidden="true" className={`${card} h-64 animate-pulse motion-reduce:animate-none`} />
                    ) : (
                        <p className={`${card} mx-auto max-w-xl text-[17px] text-color_text`}>{t(state === 'missing' ? 'studio.err.missing' : 'studio.err.generic')}</p>
                    )}
                </Wrap>
            </>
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
        <>
            <Hero
                back={back}
                title={stats.game.title}
                lead={`${t(`play.category.${stats.game.category}` as TranslationKey)} · ${t(`cur.shelf.${stats.game.shelf}` as TranslationKey)}`}
                size="md"
                visual={<Cover title={stats.game.title} src={stats.game.image} eager className="aspect-[16/10] rounded-3xl ring-1 ring-sui-line" />}
            >
                <section aria-labelledby="trial-title" className="max-w-xl">
                    <h2 id="trial-title" className="text-[15px] font-semibold text-sui-mute">
                        {t('sg.trialTitle')}
                    </h2>
                    <p className="mt-3 flex flex-wrap items-baseline gap-x-4 gap-y-1">
                        <span className="text-[3rem] font-bold leading-none tabular-nums tracking-tight sm:text-[3.5rem]">Q {stats.q ?? '—'}</span>
                        <span className="text-lg font-semibold text-sui-ink">{t(`sg.advice.${stats.advice}` as TranslationKey)}</span>
                    </p>
                    <div className="mt-5">
                        <Bar
                            onBand
                            size="lg"
                            value={stats.advice === 'running' ? (day / Math.max(1, total)) * 100 : 100}
                            label={stats.advice === 'running' ? t('sg.trialDay', { day, total, end: date(stats.game.trialEndsAt) }) : t('sg.trialEnded', { end: date(stats.game.trialEndsAt) })}
                        />
                    </div>
                    <p className="mt-3 text-[13px] leading-relaxed text-sui-mute">{t('sg.adviceRule')}</p>
                </section>
            </Hero>

            <div className="bg-background py-12 sm:py-16">
                <Wrap>
                    <div className="flex flex-wrap items-end justify-between gap-3">
                        <h2 className={ui.h2}>{t('sg.numbersTitle', { from: date(`${stats.from}T12:00:00Z`), to: date(`${stats.to}T12:00:00Z`) })}</h2>
                        {/* G4: the printable launch dossier of this game. */}
                        <Link href={`/studio/games/${slug}/dossier`} className={ui.secondary}>
                            <Icon name="file" className="h-4 w-4" />
                            {dossier.link}
                        </Link>
                    </div>
                    <ul className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
                        {stats.metrics.map((m) => {
                            // Every figure here is better when higher.
                            const cmp = m.value == null || m.median == null || m.value === m.median ? null : m.value > m.median ? 'above' : 'below';
                            const top = Math.max(m.value ?? 0, m.median ?? 0) || 1;
                            return (
                                <li key={m.key} className={`${card} flex flex-col !p-4 sm:!p-6`}>
                                    <p className="text-[15px] font-medium text-color_text_sec">{t(`sg.m.${m.key}` as TranslationKey)}</p>
                                    <p className="mt-2 text-[1.75rem] font-bold leading-none sm:text-[2rem] tabular-nums tracking-tight text-color_text">{num(m.value, m.key)}</p>
                                    <div aria-hidden="true" className="mt-5 space-y-1.5">
                                        <div className="h-2 rounded-full bg-color_hover">
                                            <div className="h-full rounded-full bg-sui-accent" style={{ width: `${((m.value ?? 0) / top) * 100}%` }} />
                                        </div>
                                        <div className="h-2 rounded-full bg-color_hover">
                                            <div className="h-full rounded-full bg-zinc-400 dark:bg-zinc-500" style={{ width: `${((m.median ?? 0) / top) * 100}%` }} />
                                        </div>
                                    </div>
                                    <p className="mt-3 text-[13px] text-color_text_sec">
                                        <span aria-hidden="true" className="mr-1.5 inline-block h-2 w-2 rounded-full bg-zinc-400 dark:bg-zinc-500" />
                                        {t('sg.median')}: <span className="tabular-nums">{num(m.median, m.key)}</span>
                                        {cmp && (
                                            <span className={`font-semibold ${cmp === 'above' ? 'text-emerald-700 dark:text-emerald-400' : 'text-orange-700 dark:text-orange-300'}`}>
                                                {' '}· {t(cmp === 'above' ? 'sg.above' : 'sg.below')}
                                            </span>
                                        )}
                                    </p>
                                </li>
                            );
                        })}
                    </ul>
                    <div className="mt-6 max-w-[70ch] space-y-1 text-[13px] leading-relaxed text-color_text_sec">
                        <p>{t('sg.playFit')}</p>
                        <p>{t('sg.privacy')}</p>
                    </div>
                </Wrap>
            </div>
            <GameDevlog slug={slug} />
        </>
    );
}
