'use client';

/**
 * B5 · `/me/recap`: last week (from Monday) and, from 15/12 to 15/2, the
 * year. The year card is a 1080×1920 image to save or share through C1
 * (ShareLink kind RECAP, the year in `score`). Play time stays on this page:
 * the card and the link preview carry public numbers only.
 */

import dynamic from 'next/dynamic';
import { EmptyNext } from '@/src/components/ui/empty-next';
import Link from '@/src/components/locale-link';
import { useEffect, useState } from 'react';
import { useLanguage } from '@/src/context/languageContext';
import { useOptionalPlayer } from '@/src/context/playerContext';
import { authHeaders } from '@/src/lib/player/sync';
import { ShareSheet, type ShareTarget } from '@/src/components/share/share-sheet';
import type { WeekRecap, YearRecap } from '@/src/lib/recap/window';
import type { TranslationKey } from '@/src/constants/translations';
import { vnDay } from '@/src/lib/player/ids';
import { thisWeek, weekDays, type ThisWeek } from './this-week';
import { playPath } from '@/src/data/play-path';

const PassportInvite = dynamic(() => import('@/src/components/year-passport/invite'), { ssr: false });

interface Payload {
    week: WeekRecap;
    year: YearRecap | null;
    /** Under 18: no link and no picture (doc 136). */
    minor: boolean;
}

type Load = { state: 'loading' } | { state: 'ok'; data: Payload } | { state: 'none' } | { state: 'error' };

export function MyRecapView() {
    const { t, locale } = useLanguage();
    const player = useOptionalPlayer();
    const identity = player?.identity ?? null;
    const [load, setLoad] = useState<Load>({ state: 'loading' });
    const [card, setCard] = useState<string | null>(null);
    const [share, setShare] = useState<ShareTarget | null>(null);

    useEffect(() => {
        if (!identity) return;
        if (identity.ephemeral || (identity.kind === 'guest' && !identity.registered)) {
            setLoad({ state: 'none' });
            return;
        }
        let cancelled = false;
        fetch('/api/player/recap', { headers: authHeaders(identity), credentials: 'same-origin', cache: 'no-store' })
            .then(async (res) => {
                if (!res.ok) throw new Error(String(res.status));
                const data = (await res.json()) as Payload;
                if (!cancelled) setLoad({ state: 'ok', data });
            })
            .catch(() => {
                if (!cancelled) setLoad({ state: 'error' });
            });
        return () => {
            cancelled = true;
        };
    }, [identity]);

    const year = load.state === 'ok' ? load.data.year : null;
    const minor = load.state === 'ok' && load.data.minor;

    // S12: this week so far, from this device: what the result card has just shown.
    const [week, setWeek] = useState<ThisWeek | null>(null);
    useEffect(() => {
        if (!identity || identity.ephemeral) return;
        let cancelled = false;
        (async () => {
            const { readAllGameStats, readDay } = await import('@/src/lib/player/record');
            const today = vnDay();
            const [days, stats] = await Promise.all([Promise.all(weekDays(today).map((d) => readDay(identity.playerId, d))), readAllGameStats(identity.playerId)]);
            if (!cancelled) setWeek(thisWeek(today, days, stats));
        })().catch(() => undefined);
        return () => {
            cancelled = true;
        };
    }, [identity]);

    // The card needs the player's headers, so it is fetched, not linked.
    useEffect(() => {
        if (!identity || !year || year.rounds === 0 || minor) return;
        let url: string | null = null;
        let cancelled = false;
        fetch('/api/player/recap/card', { headers: authHeaders(identity), credentials: 'same-origin', cache: 'no-store' })
            .then(async (res) => {
                if (!res.ok) return;
                url = URL.createObjectURL(await res.blob());
                if (!cancelled) setCard(url);
            })
            .catch(() => undefined);
        return () => {
            cancelled = true;
            if (url) URL.revokeObjectURL(url);
        };
    }, [identity, year, minor]);

    const nf = (n: number) => n.toLocaleString(locale);
    const shortDate = (day: string) =>
        new Date(`${day}T12:00:00Z`).toLocaleDateString(locale, { day: 'numeric', month: 'numeric', timeZone: 'UTC' });
    const skillName = (skill: string) => t(`skill.${skill}` as TranslationKey);

    return (
        <div className="container mx-auto max-w-3xl px-4 py-6">
            <h1 className="text-2xl font-bold text-color_text sm:text-3xl">{t('recap.title')}</h1>
            <PassportInvite className="mt-4" />

            {load.state === 'error' ? (
                <p role="alert" className="mt-6 rounded-lg border border-border_detail bg-color_sec p-4 text-sm text-color_text">{t('skills.offline')}</p>
            ) : null}

            {week && week.rounds > 0 ? (
                <section aria-labelledby="recap-now" data-testid="recap-this-week" className="mt-6 rounded-lg border border-border_detail bg-color_sec p-4">
                    <h2 id="recap-now" className="text-lg font-semibold text-color_text">{t('s12.recap.thisWeek')}</h2>
                    <dl className="mt-4 grid grid-cols-3 gap-3">
                        <Stat value={nf(week.rounds)} label={t('recap.rounds')} />
                        <Stat value={nf(week.games)} label={t('recap.gamesPlayed')} />
                        <Stat value={nf(week.records)} label={t('s12.recap.records')} />
                    </dl>
                </section>
            ) : null}

            {load.state === 'ok' ? <Week week={load.data.week} nf={nf} shortDate={shortDate} skillName={skillName} /> : null}
            {load.state === 'none' ? <EmptyNext text={t('recap.weekEmpty')} /> : null}

            {year && year.rounds > 0 ? (
                <section aria-labelledby="recap-year" className="mt-6 rounded-lg border border-border_detail bg-color_sec p-4">
                    <h2 id="recap-year" className="text-lg font-semibold text-color_text">{t('recap.yearTitle', { year: year.year })}</h2>
                    <p className="mt-1 text-sm text-color_text_sec">{t('recap.yearOpen')}</p>
                    <div className={`mt-4 grid gap-6 ${minor ? '' : 'sm:grid-cols-[1fr_220px]'}`}>
                        <div>
                            <dl className="grid grid-cols-2 gap-3">
                                <Stat value={nf(year.rounds)} label={t('recap.rounds')} />
                                <Stat value={nf(year.minutes)} label={t('recap.minutes')} />
                                <Stat value={nf(year.gamesPlayed)} label={t('recap.gamesPlayed')} />
                                <Stat value={nf(year.daysPlayed)} label={t('recap.days')} />
                                <Stat value={nf(year.newRecords)} label={t('s12.recap.beaten')} />
                                <Stat value={nf(year.longestStreak)} label={t('recap.longest')} />
                            </dl>
                            {year.topGames.length > 0 ? (
                                <>
                                    <h3 className="mt-4 text-sm font-semibold text-color_text">{t('recap.topGames')}</h3>
                                    <ol className="mt-1 list-decimal pl-5 text-sm text-color_text">
                                        {year.topGames.map((g) => (
                                            <li key={g.slug}>
                                                <Link href={`${playPath(g.slug)}`} className="hover:underline">{g.title}</Link>
                                            </li>
                                        ))}
                                    </ol>
                                </>
                            ) : null}
                            {year.topSkill ? <p className="mt-3 text-sm text-color_text">{t('recap.topSkill', { skill: skillName(year.topSkill) })}</p> : null}
                        </div>
                        {minor ? (
                            <p className="text-sm text-color_text_sec">{t('recap.minorNote')}</p>
                        ) : (
                        <div>
                            {card ? (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img src={card} alt={t('recap.cardAlt', { year: year.year })} width={1080} height={1920} className="h-auto w-full rounded-lg border border-border_detail" />
                            ) : (
                                <div className="aspect-[9/16] w-full animate-pulse rounded-lg bg-border_detail" aria-hidden="true" />
                            )}
                            <div className="mt-3 flex flex-wrap gap-2">
                                {card ? (
                                    <a
                                        href={card}
                                        download={`game9k-${year.year}.png`}
                                        className="inline-flex min-h-11 items-center rounded-lg border border-border_detail px-4 text-sm font-semibold text-color_text hover:bg-color_hover"
                                    >
                                        {t('recap.download')}
                                    </a>
                                ) : null}
                                <button
                                    type="button"
                                    className="inline-flex min-h-11 items-center rounded-lg bg-color_accent px-4 text-sm font-semibold text-white dark:text-background hover:opacity-90"
                                    onClick={() =>
                                        setShare({
                                            kind: 'RECAP',
                                            score: year.year,
                                            title: t('recap.yearTitle', { year: year.year }),
                                            text: t('recap.shareText', { year: year.year, rounds: nf(year.rounds), games: nf(year.gamesPlayed) }),
                                        })
                                    }
                                >
                                    {t('recap.share')}
                                </button>
                            </div>
                            <p className="mt-2 text-xs text-color_text_sec">{t('recap.publicNote')}</p>
                        </div>
                        )}
                    </div>
                </section>
            ) : null}

            {share ? <ShareSheet target={share} surface="B5" onClose={() => setShare(null)} /> : null}
        </div>
    );
}

function Week({
    week,
    nf,
    shortDate,
    skillName,
}: {
    week: WeekRecap;
    nf: (n: number) => string;
    shortDate: (d: string) => string;
    skillName: (s: string) => string;
}) {
    const { t } = useLanguage();
    return (
        <section aria-labelledby="recap-week" className="mt-6 rounded-lg border border-border_detail bg-color_sec p-4">
            <h2 id="recap-week" className="text-lg font-semibold text-color_text">
                {t('recap.weekTitle', { from: shortDate(week.weekStart), to: shortDate(week.weekEnd) })}
            </h2>
            {week.rounds === 0 && week.minutes === 0 ? (
                <p className="mt-2 text-sm text-color_text_sec">{t('recap.weekEmpty')}</p>
            ) : (
                <>
                    <dl className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                        <Stat value={nf(week.rounds)} label={t('recap.rounds')} />
                        <Stat value={nf(week.minutes)} label={t('recap.minutes')} />
                        <Stat value={nf(week.daysPlayed)} label={t('recap.days')} />
                        <Stat value={nf(week.newRecords)} label={t('s12.recap.beaten')} />
                        <Stat value={nf(week.newGames)} label={t('recap.newGames')} />
                        <Stat value={nf(week.streak)} label={t('recap.streak')} />
                    </dl>
                    {week.topGame ? (
                        <p className="mt-4 text-sm text-color_text">
                            <span className="text-color_text_sec">{t('recap.topGame')}: </span>
                            <Link href={`${playPath(week.topGame.slug)}`} className="font-semibold hover:underline">{week.topGame.title}</Link>
                        </p>
                    ) : null}
                    {week.improvedSkill ? (
                        <p className="mt-1 text-sm text-color_text">
                            {t('recap.improved', { skill: skillName(week.improvedSkill.skill), n: week.improvedSkill.delta })}
                        </p>
                    ) : null}
                </>
            )}
        </section>
    );
}

function Stat({ value, label }: { value: string; label: string }) {
    return (
        <div className="flex flex-col-reverse rounded-lg border border-border_detail p-3">
            <dt className="text-xs text-color_text_sec">{label}</dt>
            <dd className="text-2xl font-bold tabular-nums text-color_text">{value}</dd>
        </div>
    );
}
