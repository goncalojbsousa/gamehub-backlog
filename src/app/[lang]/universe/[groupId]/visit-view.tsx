'use client';

/**
 * N10 · `/universe/[groupId]`: a friend group seen from outside. After J4 (H6): its Earth
 * (3D on tap), name, the stage its ship is on and its stamps, size, hearts, the festival
 * decorations of the season; the games its members play together; a quiet report link at
 * the bottom. No coordinates, no member names, no join button, no invite code.
 */

import Link from '@/src/components/locale-link';
import { useCallback, useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { FaFlag, FaHeart } from 'react-icons/fa';
import { useLanguage } from '@/src/context/languageContext';
import { gameTitle } from '@/src/data/playcombo';
import type { TranslationKey } from '@/src/constants/translations';
import { PlanetStage } from '@/src/components/planet/planet-stage';
import { PLANET_THEMES, groupPlanetTheme } from '@/src/lib/planet/themes';
import { STAGE_COUNT } from '@/src/lib/journey/stages';
import { REPORT_REASONS, type PlanetVisit, type ReportReason } from '@/src/lib/universe/rules';
import { HeartButton } from '@/src/components/universe/heart-button';
import { Stamps, useStopName } from '@/src/components/universe/stage-road';
import { UniverseNotice, api, card, secondary, useUniverseError } from '@/src/components/universe/shared';
import { playPath } from '@/src/data/own-games';

/** Every group's planet is the Earth (J4). */
const EARTH = PLANET_THEMES.find((x) => x.id === 'earth') ?? groupPlanetTheme('earth');

const REASON_LABEL: Record<ReportReason, TranslationKey> = {
    NAME: 'universe.reason.NAME',
    SCAM: 'universe.reason.SCAM',
    ADULT: 'universe.reason.ADULT',
    OTHER: 'universe.reason.OTHER',
};

function Report({ id, done }: { id: string; done: boolean }) {
    const { t } = useLanguage();
    const [open, setOpen] = useState(false);
    const [reason, setReason] = useState<ReportReason | null>(null);
    const [sent, setSent] = useState(done);
    const [busy, setBusy] = useState(false);

    if (sent) return <p className="mt-8 text-sm text-color_text_sec">{t('universe.reported')}</p>;
    if (!open) {
        return (
            <button type="button" onClick={() => setOpen(true)} className="mt-8 inline-flex min-h-11 items-center gap-2 text-sm text-color_text_sec hover:text-color_text">
                <FaFlag aria-hidden /> {t('universe.report')}
            </button>
        );
    }
    const send = async () => {
        if (!reason) return;
        setBusy(true);
        const r = await api(`/api/universe/${id}/report`, { method: 'POST', body: JSON.stringify({ reason }) });
        setBusy(false);
        if (r.ok) setSent(true);
    };
    return (
        <fieldset className={`${card} mt-8`}>
            <legend className="px-1 text-sm font-semibold text-color_text">{t('universe.reportAsk')}</legend>
            <div className="mt-1 flex flex-col">
                {REPORT_REASONS.map((r) => (
                    <label key={r} className="flex min-h-11 cursor-pointer items-center gap-3 text-color_text">
                        <input type="radio" name="reason" value={r} checked={reason === r} onChange={() => setReason(r)} className="h-5 w-5" />
                        {t(REASON_LABEL[r])}
                    </label>
                ))}
            </div>
            <div className="mt-3 flex gap-2">
                <button type="button" disabled={!reason || busy} onClick={send} className={secondary}>{t('universe.reportSend')}</button>
                <button type="button" onClick={() => setOpen(false)} className="min-h-11 px-4 text-sm text-color_text_sec">{t('universe.reportCancel')}</button>
            </div>
        </fieldset>
    );
}

export function VisitView({ id }: { id: string }) {
    const { t } = useLanguage();
    const { status } = useSession();
    const errorText = useUniverseError();
    const stopName = useStopName();
    const [visit, setVisit] = useState<PlanetVisit | null>(null);
    const [error, setError] = useState<string | null>(null);

    const load = useCallback(async () => {
        setError(null);
        const r = await api<PlanetVisit>(`/api/universe/${id}`);
        if (r.ok) setVisit(r.data);
        else setError(r.status === 400 || r.status === 404 ? t('universe.notFound') : errorText(r.data.code));
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [id]);

    useEffect(() => {
        if (status === 'authenticated') void load();
    }, [status, load]);

    if (status === 'loading') return null;
    const back = (
        <Link href="/universe" className="inline-flex min-h-11 items-center text-sm font-medium text-blue-600 hover:underline">
            ‹ {t('universe.back')}
        </Link>
    );
    if (status !== 'authenticated' || error || !visit) {
        return (
            <div className="container mx-auto max-w-2xl px-4 py-6">
                {back}
                <h1 className="mt-1 text-2xl font-bold text-color_text">{t('universe.visitTitle')}</h1>
                {status !== 'authenticated' ? (
                    <UniverseNotice text={t('universe.signIn')} signIn next={`/universe/${id}`} />
                ) : error ? (
                    <UniverseNotice text={error} retry={error === t('universe.notFound') ? undefined : () => void load()} />
                ) : null}
            </div>
        );
    }

    const p = visit.planet;
    const given = (heartsLeft: number, hearts: number) => setVisit((v) => (v ? { ...v, heartsLeft, planet: { ...v.planet, hearted: true, hearts } } : v));

    return (
        <div className="container mx-auto max-w-2xl px-4 py-6">
            {back}
            <h1 className="mt-1 break-words text-2xl font-bold text-color_text sm:text-3xl">{p.name}</h1>
            {visit.greeting ? <p className="mt-1 break-words text-color_text_sec">“{visit.greeting}”</p> : null}
            <p className="mt-2 font-medium text-color_text">
                {p.stage > STAGE_COUNT ? stopName(p.stage) : t('j4.universe.stage', { n: p.stage, name: stopName(p.stage) })}
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-2">
                <Stamps done={p.done} className="rounded-md bg-color_main px-2 py-1" />
                <span className="rounded-md bg-color_main px-2 py-0.5 text-sm text-color_text">
                    {p.members === null ? t('universe.membersFew') : t('universe.members', { n: p.members })}
                </span>
                <span className="flex items-center gap-1 rounded-md bg-color_main px-2 py-0.5 text-sm text-rose-600">
                    <FaHeart aria-hidden /> {p.hearts}
                </span>
                {visit.festival ? (
                    <span className="rounded-md bg-color_main px-2 py-0.5 text-sm text-color_text">{t(`j4.decor.${visit.festival}` as TranslationKey)}</span>
                ) : null}
            </div>

            <div className="mt-4">
                <PlanetStage theme={EARTH} groupName={p.name} />
            </div>

            <div className="mt-4">
                <HeartButton planet={p} heartsLeft={visit.heartsLeft} onGiven={given} wide />
                <p className="mt-2 text-center text-xs text-color_text_sec">{t('universe.heartNote')}</p>
            </div>

            <section aria-labelledby="uv-games" className="mt-8">
                <h2 id="uv-games" className="text-lg font-bold text-color_text">{t('universe.games')}</h2>
                {visit.games.length ? (
                    <ul className="mt-3 grid grid-cols-3 gap-3">
                        {visit.games.map((g) => (
                            <li key={g.slug} className="min-w-0">
                                <Link href={`${playPath(g.slug)}`} className="block overflow-hidden rounded-xl border border-border_detail bg-color_sec">
                                    {/* Catalogue covers come from the game hosts at their own size. */}
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    <img src={g.image} alt="" loading="lazy" decoding="async" className="aspect-[4/3] w-full bg-slate-800 object-cover" />
                                    <span className="block truncate px-2 py-2 text-sm font-semibold text-color_text">{gameTitle(g, t)}</span>
                                </Link>
                            </li>
                        ))}
                    </ul>
                ) : (
                    <p className="mt-2 text-sm text-color_text_sec">
                        {t('universe.gamesNone')}{' '}
                        <Link href="/play" className="font-semibold text-blue-600 hover:underline">{t('universe.play')}</Link>
                    </p>
                )}
            </section>

            <Report id={p.id} done={visit.reported} />
        </div>
    );
}
