'use client';

/**
 * H4 · `/friends/[id]/journey/[planet]` and `/journey/[planet]`: look again at a body the ship has
 * collected (docs/nghiep-vu/23-hanh-trinh-he-mat-troi.md, mục 4a.3). 2D at once, 3D on tap.
 * A body the ship has not collected does not open: the page says how to get there.
 * The Earth is the ship's home from the start, so it always opens.
 */

import dynamic from 'next/dynamic';
import Link from '@/src/components/locale-link';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useLanguage } from '@/src/context/languageContext';
import { canRender3d } from '@/src/components/planet/can-render-3d';
import { FACTS, distance } from '@/src/lib/journey/ephemeris';
import { STAGE_IDS } from '@/src/lib/journey/stages';
import { bodyName, bodyPosition, bodyState, canReview, stageNumber, type BodyId } from './bodies';
import { Globe2d } from './globe-2d';
import { shipBase, useShip, type ShipRef } from './use-ship';
import { ChipLine, Notice, PlayLink, ShipHeader, card, pageWrap, ImageCredit } from './ui';
import type { TranslationKey } from '@/src/constants/translations';

const Planet3d = dynamic(() => import('./planet-3d'), { ssr: false });

export function PlanetReviewView({ ship: ref, body }: { ship: ShipRef; body: BodyId }) {
    const { t, locale } = useLanguage();
    const { load, retry } = useShip(ref);
    const [now, setNow] = useState<Date | null>(null);
    const [can3d, setCan3d] = useState(false);
    const [show3d, setShow3d] = useState(false);
    const [ready3d, setReady3d] = useState(false);
    const [failed3d, setFailed3d] = useState(false);

    useEffect(() => {
        setNow(new Date());
        setCan3d(canRender3d());
    }, []);

    const ship = load.status === 'ready' ? load.ship : null;
    const state = bodyState(body, ship);
    const known = load.status === 'ready' || load.status === 'fresh';
    const open = canReview(state) && (body === 'earth' || known);
    const name = bodyName(body, t);
    const base = shipBase(ref);
    const fmtDate = useMemo(() => new Intl.DateTimeFormat(locale, { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }), [locale]);
    const fmtDay = useMemo(() => new Intl.DateTimeFormat(locale, { day: '2-digit', month: '2-digit', year: 'numeric' }), [locale]);
    const nf = useMemo(() => new Intl.NumberFormat(locale, { maximumFractionDigits: 2 }), [locale]);
    const on3dReady = useCallback(() => setReady3d(true), []);
    const on3dFail = useCallback(() => {
        setFailed3d(true);
        setShow3d(false);
    }, []);

    if (body !== 'earth') {
        if (load.status === 'signIn') return <Notice title={name} text={t('j2.signIn')} signInNext={`${base}/${body}`} />;
        if (load.status === 'notMember') return <Notice title={name} text={t('j2.notMember')} />;
        if (known && !open) return <Notice title={name} text={t('j2.review.locked', { name })} back={`${base}/system`} />;
    }

    const facts = FACTS[body];
    const stamp = ship?.stamps.find((s) => s.stage === stageNumber(body));
    const others = STAGE_IDS.filter((id) => id !== body && canReview(bodyState(id, ship)));
    const dateText = now ? fmtDate.format(now) : '';

    return (
        <div className={pageWrap}>
            <ShipHeader back={base} ship={ship} loading={load.status === 'loading'} title={name} lead={stamp ? t('j2.review.collectedOn', { date: fmtDay.format(new Date(stamp.completedAt)) }) : ''} />
            {load.status === 'error' && body !== 'earth' ? (
                <p className="mt-3 flex flex-wrap items-center gap-3 text-sm text-color_text_sec">
                    {t('j2.error')}
                    <button type="button" onClick={retry} className="min-h-11 rounded-full border border-border_detail px-4 font-medium text-color_text hover:bg-color_hover">
                        {t('j2.retry')}
                    </button>
                </p>
            ) : null}
            <div className="mt-4 flex flex-col gap-4 lg:grid lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start xl:grid-cols-[minmax(0,1fr)_26rem]">
                <div className="contents lg:block lg:min-w-0">
                    <section className={`${card} order-1 p-0 xl:flex xl:items-start`}>
                        <div className="relative mx-auto aspect-square w-full max-w-[min(100%,calc(100dvh-13rem))] flex-none overflow-hidden rounded-2xl bg-slate-950 xl:mx-0 xl:w-[min(100%,calc(100dvh-13rem))]">
                            {now && open ? (
                                show3d ? (
                                    <>
                                        <Planet3d id={body} at={now} label={t('j2.review.alt', { name, date: dateText })} onReady={on3dReady} onFail={on3dFail} />
                                        {!ready3d ? <p className="absolute inset-0 flex items-center justify-center text-sm text-white/80">{t('j2.loading3d')}</p> : null}
                                    </>
                                ) : (
                                    <div className="absolute inset-[6%]">
                                        <Globe2d id={body} at={now} label={t('j2.review.alt', { name, date: dateText })} />
                                    </div>
                                )
                            ) : (
                                <div className="absolute inset-0 animate-pulse bg-slate-900" aria-busy="true" />
                            )}
                            <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-end gap-2 p-2">
                                {can3d && open ? (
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
                            {show3d && ready3d ? (
                                <p className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-2 pt-6 text-center text-xs text-white/85">{t('j2.hint3d')}</p>
                            ) : null}
                        </div>
                        <div className="min-w-0 space-y-2 p-3 text-sm text-color_text_sec sm:p-4 xl:flex-1">
                            <p>{t('j2.review.lead')}</p>
                            {body !== 'sun' ? <p>{t('j2.review.axisNote')} {show3d ? t('j2.review.spinNote') : ''}</p> : <p className="font-semibold text-color_text">{t('j2.sunWarn')}</p>}
                            {failed3d ? <p>{t('j2.failed3d')}</p> : !can3d && now ? <p className="text-xs">{t('j2.no3d')}</p> : null}
                            <ImageCredit />
                        </div>
                    </section>
                </div>
                <aside className="contents lg:flex lg:min-w-0 lg:flex-col lg:gap-4">
                    <div className="order-2">
                        <ChipLine text={t(`j2.chip.${body}` as TranslationKey)} />
                    </div>
                    <section className={`${card} order-3`}>
                        <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
                            <Fact label={t('j2.review.radius')} value={`${nf.format(facts.radiusKm)} km`} />
                            <Fact label={t('j2.review.tilt')} value={`${nf.format(facts.tiltDeg)}°${facts.tiltDeg > 90 ? ` · ${t('j2.review.backwards')}` : ''}`} />
                            {facts.orbitDays ? <Fact label={body === 'moon' ? t('j2.review.moonYear') : t('j2.review.year')} value={t('j2.review.days', { n: nf.format(facts.orbitDays) })} /> : null}
                            {body !== 'sun' && now ? <Fact label={t('j2.review.distance')} value={`${nf.format(distance(bodyPosition(body, now)))} AU`} /> : null}
                        </dl>
                    </section>
                    <div className="order-4 flex flex-col gap-3">
                        <Link href={`${base}/system`} className="flex min-h-11 items-center justify-center rounded-full border border-border_detail px-5 text-sm font-semibold text-color_text hover:bg-color_hover">
                            {t('j2.review.inSystem')}
                        </Link>
                        {/* The last stage: the way out, to the planets of other stars. */}
                        {body === 'sun' ? (
                            <Link href="/journey/sky" prefetch={false} className="flex min-h-11 items-center justify-center gap-2 rounded-full border border-sky-400/60 bg-sky-500/10 px-5 text-sm font-semibold text-color_text hover:bg-sky-500/20">
                                <span aria-hidden>🌌</span> {t('exo.next.title')} →
                            </Link>
                        ) : null}
                        <PlayLink />
                    </div>
                    {others.length ? (
                        <section className={`${card} order-5`}>
                            <h2 className="font-semibold text-color_text">{t('j2.collection.title')}</h2>
                            <ul className="mt-2 flex flex-wrap gap-2">
                                {others.map((id) => (
                                    <li key={id}>
                                        <Link href={`${base}/${id}`} className="inline-flex min-h-11 items-center rounded-full border border-border_detail px-4 text-sm font-medium text-color_text hover:bg-color_hover">
                                            {bodyName(id, t)}
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </section>
                    ) : null}
                </aside>
            </div>
        </div>
    );
}

function Fact({ label, value }: { label: string; value: string }) {
    return (
        <div className="min-w-0">
            <dt className="text-color_text_sec">{label}</dt>
            <dd className="font-semibold tabular-nums text-color_text">{value}</dd>
        </div>
    );
}
