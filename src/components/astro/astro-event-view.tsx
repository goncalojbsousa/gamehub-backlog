'use client';

/**
 * A2–A5 · One appointment (/events/sky/[id]): when (Vietnam time, days and hours left), how sure the time is,
 * the Solar System at that minute (2D at once, 3D on demand), "Tôi đã ở đó" for whoever opens the
 * 3D scene within ±10 minutes (the server's clock decides), the share card of that moment, the
 * line challenge and the Bảng vàng. Rewards are badges and decorations only: no money, no ticket,
 * no draw, no stake (luật 5).
 */

import dynamic from 'next/dynamic';
import Link from '@/src/components/locale-link';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useLanguage } from '@/src/context/languageContext';
import { useOptionalPlayer } from '@/src/context/playerContext';
import { authHeaders } from '@/src/lib/player/sync';
import { canRender3d } from '@/src/components/planet/can-render-3d';
import { STAGE_IDS } from '@/src/lib/journey/stages';
import { SolarMap2d } from '@/src/components/journey/solar/solar-map-2d';
import type { BodyId, BodyState } from '@/src/components/journey/solar/bodies';
import type { AstroEvent } from '@/src/lib/astro/events';
import { isSolarEclipse } from '@/src/lib/astro/eclipses';
import type { AstroEventPage } from '@/src/lib/astro/server';
import { AlignmentFinder } from './alignment-finder';
import { Countdown, useNow, vnDayText, vnText, weekText, whenText } from './countdown';
import { EVENT_ICON, bodyLabel, eventTitle } from './labels';
import { useAstroPresence } from './use-presence';

/** Trục XYZ tắt ở cảnh sự kiện: không chọn thiên thể. */
const noSelect = () => {};

const Solar3d = dynamic(() => import('@/src/components/journey/solar/solar-3d'), { ssr: false });
const ShareSheet = dynamic(() => import('@/src/components/share/share-sheet').then((m) => m.ShareSheet), { ssr: false });

const WINDOW = 10 * 60_000;
const card = 'rounded-2xl border border-border_detail bg-color_sec p-4';

export function AstroEventView({ event: built }: { event: AstroEvent }) {
    const { t, locale } = useLanguage();
    const player = useOptionalPlayer();
    const identity = player?.identity ?? null;
    const now = useNow();
    const [page, setPage] = useState<AstroEventPage | null>(null);
    // The page is rebuilt every 10 minutes; the answer of the API is the newest (a deadline may have passed).
    const event = page?.event ?? built;
    const [attempt, setAttempt] = useState(0);
    const [can3d, setCan3d] = useState(false);
    const [show3d, setShow3d] = useState(false);
    const [ready3d, setReady3d] = useState(false);
    const [sharing, setSharing] = useState(false);

    useEffect(() => setCan3d(canRender3d()), []);
    useEffect(() => {
        if (player && !identity) return;
        const headers: Record<string, string> = {};
        if (identity && identity.kind !== 'ephemeral') Object.assign(headers, authHeaders(identity));
        let live = true;
        fetch(`/api/astro/event/${event.id}`, { headers, cache: 'no-store', credentials: 'same-origin' })
            .then(async (r) => (r.ok && live ? setPage((await r.json()) as AstroEventPage) : null))
            .catch(() => undefined);
        return () => {
            live = false;
        };
    }, [event.id, player, identity, attempt]);

    const moment = Date.parse(event.at);
    const inWindow = !event.week && now !== null && Math.abs(now - moment) <= WINDOW;
    const presence = useAstroPresence(show3d && ready3d && inWindow, { eventId: event.id });
    const mine = page?.mine ?? (presence?.recorded[0] ? { id: presence.recorded[0].id, seenAt: presence.recorded[0].seenAt } : null);

    // The scene shows the moment itself; while it is on, the live minute.
    const at = useMemo(() => new Date(inWindow && now ? now : moment), [inWindow, now, moment]);
    const sceneAt = useMemo(() => new Date(Math.round(at.getTime() / 60_000) * 60_000), [at]);
    const states = useMemo(() => {
        const out = {} as Record<BodyId, BodyState>;
        for (const id of STAGE_IDS) out[id] = event.bodies.includes(id) ? 'current' : 'locked';
        if (!event.bodies.includes('sun')) out.sun = 'home';
        return out;
    }, [event.bodies]);
    const names = useMemo(() => {
        const out = {} as Record<BodyId, string>;
        for (const id of STAGE_IDS) out[id] = bodyLabel(t, id);
        return out;
    }, [t]);
    const onReady = useCallback(() => setReady3d(true), []);
    const onFail = useCallback(() => setShow3d(false), []);
    const title = eventTitle(t, event);
    const bodies = event.bodies.map((b) => bodyLabel(t, b)).join(', ');

    return (
        <div className="mx-auto w-full max-w-[1400px] px-4 pb-10 pt-4 lg:px-6">
            <Link href="/events#astro" className="inline-flex min-h-6 items-center text-sm text-color_text_sec hover:text-color_text">
                ← {t('astro.back')}
            </Link>
            <div className="mt-2 grid gap-4 lg:grid-cols-[minmax(0,1fr)_24rem] lg:items-start xl:grid-cols-[minmax(0,1fr)_28rem]">
                <header className={`${card} lg:col-start-2 lg:row-start-1`}>
                    <p className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-wide text-color_text_sec">
                        <span aria-hidden className="text-xl">{EVENT_ICON[event.kind] ?? '✨'}</span>
                        {t('astro.title')}
                        {event.big ? <span className="rounded-full bg-amber-400 px-2 py-0.5 text-[11px] text-stone-900">{t('astro.big')}</span> : null}
                    </p>
                    <h1 className="mt-1 text-2xl font-extrabold leading-tight text-color_text sm:text-3xl">{title}</h1>
                    <p className="mt-1 text-sm text-color_text_sec">{t('astro.vnTime', { time: whenText(event, locale) })}</p>
                    {event.week ? null : (
                        <p className="mt-3 text-3xl font-extrabold text-color_text sm:text-4xl">
                            <Countdown at={event.at} />
                        </p>
                    )}
                    <p className="mt-2 text-xs text-color_text_sec">
                        {event.kind.startsWith('eclipse') ? t('astro.source.nasa') : event.week ? t('astro.challenge.secret') : event.kind === 'parade' ? t('astro.source.parade', { deg: event.spread ?? 0 }) : t('astro.source.jpl', { min: event.errorMin })}
                    </p>
                    {event.where ? <p className="mt-1 text-sm text-color_text">{t(event.vietnam === 'part' ? 'astro.where.vnPart' : event.vietnam ? 'astro.where.vn' : 'astro.where', { where: event.where })}</p> : null}
                    {event.where === null ? <p className="mt-1 text-sm text-color_text">{t('astro.where.none')}</p> : null}
                    {isSolarEclipse(event) ? <p className="mt-3 rounded-lg border border-color_accent/40 p-3 text-sm text-color_text"><span aria-hidden>🕶️ </span>{t('astro.eyes')}</p> : null}
                    {event.big ? <p className="mt-3 rounded-lg bg-amber-500/10 p-3 text-sm text-color_text">⚡ {t('astro.boostRule', { bodies, day: weekText(event, locale) ?? vnDayText(event.at, locale) })}</p> : null}
                </header>

                <section className={`${card} p-0 lg:col-start-1 lg:row-span-3 lg:row-start-1`} aria-label={title}>
                    <div className="relative mx-auto aspect-square w-full max-w-[min(100%,calc(100dvh-12rem))] overflow-hidden rounded-2xl bg-slate-950">
                        {show3d ? (
                            <Solar3d at={sceneAt} mode="easy" states={states} label={title} axes={false} selected={null} onReady={onReady} onFail={onFail} />
                        ) : (
                            <SolarMap2d at={sceneAt} orbitsAt={sceneAt} mode="easy" states={states} names={names} label={t('astro.sceneLabel', { time: vnText(sceneAt.toISOString(), locale) })} axes={false} selected={null} onSelect={noSelect} />
                        )}
                        <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between gap-2 p-2">
                            <span className="rounded-full bg-black/60 px-3 py-1 text-xs font-semibold text-white">{t('j2.mode.easy')}</span>
                            {can3d ? (
                                <button
                                    type="button"
                                    onClick={() => {
                                        setReady3d(false);
                                        setShow3d((v) => !v);
                                    }}
                                    className="pointer-events-auto flex h-11 items-center rounded-full bg-white px-4 text-sm font-semibold text-stone-900 shadow"
                                >
                                    {show3d ? t('j2.view2d') : t('j2.view3d')}
                                </button>
                            ) : null}
                        </div>
                    </div>
                </section>

                <section aria-labelledby="astro-there" className={`${card} lg:col-start-2`}>
                    <h2 id="astro-there" className="font-bold text-color_text">
                        <span aria-hidden>🏅 </span>
                        {t('astro.there.title')}
                    </h2>
                    {mine ? (
                        <>
                            <p className="mt-1 text-sm text-emerald-700 dark:text-emerald-400">✓ {t('astro.there.done', { time: vnText(mine.seenAt, locale) })}</p>
                            <button type="button" onClick={() => setSharing(true)} className="mt-3 flex min-h-11 w-full items-center justify-center rounded-full bg-blue-600 px-5 text-sm font-semibold text-white hover:bg-blue-700">
                                {t('astro.share')}
                            </button>
                        </>
                    ) : inWindow ? (
                        <p className="mt-1 text-sm text-color_text">{can3d ? t('astro.there.now') : t('astro.there.no3d')}</p>
                    ) : (
                        <p className="mt-1 text-sm text-color_text_sec">{t('astro.there.how')}</p>
                    )}
                    {presence && !presence.recorded.length && inWindow ? <p className="mt-1 text-xs text-color_text_sec">{t('astro.there.missed')}</p> : null}
                </section>
            </div>

            {page?.challenge ? (
                <div className="mt-4">
                    <AlignmentFinder eventId={event.id} challenge={page.challenge} onSent={() => setAttempt((n) => n + 1)} />
                </div>
            ) : null}

            {page ? (
                <section aria-labelledby="astro-gold" className={`${card} mt-4`}>
                    <h2 id="astro-gold" className="font-bold text-color_text">
                        <span aria-hidden>🏆 </span>
                        {t('astro.gold.title')}
                    </h2>
                    <p className="mt-1 text-sm text-color_text_sec">{t('astro.gold.present', { n: page.board.present })}</p>
                    {page.board.rightGroups.length ? (
                        <ul className="mt-2 flex flex-wrap gap-2">
                            {page.board.rightGroups.map((g, i) => (
                                <li key={i} className="rounded-full border border-amber-400/60 bg-amber-500/10 px-3 py-1 text-sm text-color_text">
                                    {g.label.kind === 'named' ? g.label.name : g.label.kind === 'family' ? t('astro.gold.family') : t('astro.gold.friends')}
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <p className="mt-1 text-sm text-color_text_sec">{page.challenge && !page.challenge.closed ? t('astro.gold.after') : t('astro.gold.none')}</p>
                    )}
                    <p className="mt-2 text-xs text-color_text_sec">{t('astro.rewards')}</p>
                </section>
            ) : null}

            {sharing && mine ? (
                <ShareSheet target={{ kind: 'ASTRO', score: mine.id, text: t('astro.shareText', { title, time: vnText(event.at, locale) }), title }} surface="astro" onClose={() => setSharing(false)} />
            ) : null}
        </div>
    );
}
