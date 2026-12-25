'use client';

/**
 * H5 · `/friends/[id]/journey/system` and `/journey/system`: the ship's Solar System at the real
 * date and time (docs/nghiep-vu/23-hanh-trinh-he-mat-troi.md, mục 9a). Seen from above in 2D at
 * once; 3D only after "Xem 3D". Both distance modes are always named on screen. Bodies the ship
 * has not collected stay dim in their true places.
 *
 * "Trục XYZ" (on by default, in 2D and 3D): the ecliptic J2000 axes through the Sun at (0, 0, 0)
 * with AU marks, and the coordinates in AU of the body chosen on the map (at first the one the
 * ship is heading to). The distance mode moves the marks, never the numbers.
 */

import dynamic from 'next/dynamic';
import Link from '@/src/components/locale-link';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLanguage } from '@/src/context/languageContext';
import { canRender3d } from '@/src/components/planet/can-render-3d';
import { distance, moonFromEarth, AU_KM, type DistanceMode } from '@/src/lib/journey/ephemeris';
import { STAGE_IDS, STAGES } from '@/src/lib/journey/stages';
import { BY_DISTANCE, isOwned, bodyName, bodyPosition, bodyState, canReview, stageNumber, type BodyId, type BodyState } from './bodies';
import { SolarMap2d } from './solar-map-2d';
import { useAstroPresence } from '@/src/components/astro/use-presence';
import { shipBase, useShip, type ShipRef } from './use-ship';
import { ChipLine, ImageCredit, Notice, PlayLink, ShipHeader, StateBadge, pageWrap, card } from './ui';

const Solar3d = dynamic(() => import('./solar-3d'), { ssr: false });

const DAY = 86_400_000;
const RANGE_DAYS = 3650;
/** Days per second while time plays. */
const PLAY_SPEED = 40;

export function SolarSystemView({ ship: ref }: { ship: ShipRef }) {
    const { t, locale } = useLanguage();
    const { load, retry } = useShip(ref);
    const [now, setNow] = useState<Date | null>(null);
    const [offset, setOffset] = useState(0);
    const [mode, setMode] = useState<DistanceMode>('easy');
    const [playing, setPlaying] = useState(false);
    const [can3d, setCan3d] = useState(false);
    const [show3d, setShow3d] = useState(false);
    const [ready3d, setReady3d] = useState(false);
    const [failed3d, setFailed3d] = useState(false);
    const [axes, setAxes] = useState(true);
    const [picked, setPicked] = useState<BodyId | null>(null);

    useEffect(() => {
        setNow(new Date());
        setCan3d(canRender3d());
    }, []);

    // Play: move time forward smoothly, stop at the end of the range.
    const raf = useRef(0);
    useEffect(() => {
        if (!playing) return;
        let last = performance.now();
        const step = (ts: number) => {
            const dt = (ts - last) / 1000;
            last = ts;
            setOffset((o) => {
                const next = o + dt * PLAY_SPEED;
                if (next >= RANGE_DAYS) {
                    setPlaying(false);
                    return RANGE_DAYS;
                }
                return next;
            });
            raf.current = requestAnimationFrame(step);
        };
        raf.current = requestAnimationFrame(step);
        return () => cancelAnimationFrame(raf.current);
    }, [playing]);

    const ship = load.status === 'ready' ? load.ship : null;
    // The body read out: the one chosen, else the one the ship is heading to, else home.
    const heading: BodyId = ship?.current ? STAGES[ship.current - 1].id : 'earth';
    const selected = picked ?? heading;
    const states = useMemo(() => {
        const out = {} as Record<BodyId, BodyState>;
        for (const id of STAGE_IDS) out[id] = bodyState(id, ship);
        return out;
    }, [ship]);
    const names = useMemo(() => {
        const out = {} as Record<BodyId, string>;
        for (const id of STAGE_IDS) out[id] = bodyName(id, t);
        return out;
    }, [t]);

    const at = useMemo(() => (now ? new Date(now.getTime() + Math.round(offset * 24) * (DAY / 24)) : null), [now, offset]);
    const fmtDate = useMemo(() => new Intl.DateTimeFormat(locale, { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }), [locale]);
    // A2 · "Tôi đã ở đó": the 3D scene open near an appointment (the server's clock decides).
    useAstroPresence(show3d && ready3d, ref.kind === 'group' ? { groupId: ref.groupId } : {});
    const on3dReady = useCallback(() => setReady3d(true), []);
    const on3dFail = useCallback(() => {
        setFailed3d(true);
        setShow3d(false);
    }, []);

    if (load.status === 'signIn') return <Notice title={t('j2.system.title')} text={t('j2.signIn')} signInNext={`${shipBase(ref)}/system`} />;
    if (load.status === 'notMember') return <Notice title={t('j2.system.title')} text={t('j2.notMember')} />;

    const base = shipBase(ref);
    const dateText = at ? fmtDate.format(at) : '';
    const collected = STAGE_IDS.filter((id) => canReview(states[id]));

    const stage = (
        <section className={`${card} p-0 xl:flex xl:items-start`}>
            <div className="relative mx-auto aspect-square w-full max-w-[min(100%,calc(100dvh-13rem))] flex-none overflow-hidden rounded-2xl bg-slate-950 xl:mx-0 xl:w-[min(100%,calc(100dvh-13rem),calc(100%-22rem))]">
                {at ? (
                    show3d ? (
                        <>
                            <Solar3d at={at} mode={mode} states={states} names={names} label={t('j2.system.title')} axes={axes} selected={selected} onReady={on3dReady} onFail={on3dFail} />
                            {!ready3d ? <p className="absolute inset-0 flex items-center justify-center text-sm text-white/80">{t('j2.loading3d')}</p> : null}
                        </>
                    ) : (
                        <SolarMap2d
                            at={at}
                            orbitsAt={now!}
                            mode={mode}
                            states={states}
                            names={names}
                            label={t('j2.system.lead', { date: dateText })}
                            axes={axes}
                            selected={selected}
                            onSelect={setPicked}
                        />
                    )
                ) : null}
                <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between gap-2 p-2">
                    <span className="rounded-full bg-black/60 px-3 py-1 text-xs font-semibold text-white">{mode === 'true' ? t('j2.mode.true') : t('j2.mode.easy')}</span>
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
                {show3d && ready3d ? (
                    <p className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-2 pt-6 text-center text-xs text-white/85">
                        {t('j2.hint3d')} {t('j2.legend3d')}
                    </p>
                ) : null}
            </div>
            <div className="min-w-0 space-y-3 p-3 sm:p-4 xl:flex-1">
                <div className="@container overflow-hidden rounded-2xl border border-border_detail">
                    <ControlRow label={t('j2.mode.label')}>
                        <ModeSwitch mode={mode} onChange={setMode} />
                    </ControlRow>
                    {at ? <AxesReadout at={at} axes={axes} onAxes={setAxes} selected={selected} onSelect={setPicked} names={names} /> : null}
                </div>
                <p className="text-xs leading-relaxed text-color_text_sec">
                    {mode === 'true' ? t('j2.mode.trueNote') : t('j2.mode.easyNote')} {t('j2.sizeNote')} {mode === 'true' ? t('j2.axes.trueNote') : t('j2.axes.easyNote')}
                    {!show3d ? ` ${t('j2.axes.pickHint')}` : ''}
                </p>
                {failed3d ? <p className="text-sm text-color_text_sec">{t('j2.failed3d')}</p> : !can3d && now ? <p className="text-xs text-color_text_sec">{t('j2.no3d')}</p> : null}
                <TimeControls offset={offset} setOffset={setOffset} playing={playing} setPlaying={setPlaying} dateText={dateText} />
                <ImageCredit />
            </div>
        </section>
    );

    return (
        <div className={pageWrap}>
            <ShipHeader back={base} ship={ship} loading={load.status === 'loading'} title={t('j2.system.title')} lead={at ? t('j2.system.lead', { date: dateText }) : ''} />
            {load.status === 'error' ? (
                <p className="mt-3 flex flex-wrap items-center gap-3 text-sm text-color_text_sec">
                    {t('j2.error')}
                    <button type="button" onClick={retry} className="min-h-11 rounded-full border border-border_detail px-4 font-medium text-color_text hover:bg-color_hover">
                        {t('j2.retry')}
                    </button>
                </p>
            ) : null}
            <div className="mt-4 flex flex-col gap-4 lg:grid lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start xl:grid-cols-[minmax(0,1fr)_26rem]">
                <div className="contents lg:block lg:min-w-0">
                    <div className="order-1">{stage}</div>
                </div>
                <aside className="contents lg:flex lg:min-w-0 lg:flex-col lg:gap-4">
                    <div className="order-2 grid gap-2">
                        <PlayLink />
                        <Link
                            href={`${base}/system/lab`}
                            prefetch={false}
                            className="flex min-h-11 w-full items-center justify-center gap-2 rounded-full border border-indigo-400/50 bg-indigo-500/10 px-5 text-sm font-semibold text-color_text hover:bg-indigo-500/20"
                        >
                            <span aria-hidden>🧪</span> {t('tb.lab.open')}
                        </Link>
                    </div>
                    <div className="order-3">{at ? <CoordTable at={at} states={states} names={names} /> : <div className={`${card} h-64`} aria-busy="true" />}</div>
                    <section className={`${card} order-4`}>
                        <h2 className="font-semibold text-color_text">{t('j2.collection.title')}</h2>
                        {collected.length ? (
                            <ul className="mt-2 flex flex-wrap gap-2">
                                {collected.map((id) => (
                                    <li key={id}>
                                        <Link href={`${base}/${id}`} className="inline-flex min-h-11 items-center gap-2 rounded-full border border-border_detail px-4 text-sm font-medium text-color_text hover:bg-color_hover">
                                            {t('j2.collection.open', { name: names[id] })}
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        ) : null}
                        <p className="mt-2 text-sm text-color_text_sec">{t('j2.collection.empty')}</p>
                    </section>
                    <section className={`${card} order-5`}>
                        <h2 className="font-semibold text-color_text">{t('j2.axes.title')}</h2>
                        <ul className="mt-2 space-y-1 text-sm text-color_text_sec">
                            <li>{t('j2.axes.x')}</li>
                            <li>{t('j2.axes.y')}</li>
                            <li>{t('j2.axes.z')}</li>
                            <li>{t('j2.axes.unit')}</li>
                        </ul>
                        <div className="mt-3">
                            <ChipLine text={t('j2.chip.sun')} />
                        </div>
                    </section>
                </aside>
            </div>
        </div>
    );
}

/** One labelled line of the control panel: the label on the left, its control on the right. */
function ControlRow({ label, htmlFor, children }: { label: string; htmlFor?: string; children: React.ReactNode }) {
    const text = label.replace(/[:：]\s*$/, '');
    return (
        <div className="flex min-h-14 flex-col items-stretch gap-2 border-b border-border_detail px-3 py-2.5 last:border-b-0 @min-[18rem]:flex-row @min-[18rem]:items-center @min-[18rem]:justify-between @min-[18rem]:gap-3 @min-[18rem]:py-1.5 sm:px-4">
            {htmlFor ? (
                <label htmlFor={htmlFor} className="min-w-0 text-sm font-medium leading-snug text-color_text">
                    {text}
                </label>
            ) : (
                <span className="min-w-0 text-sm font-medium leading-snug text-color_text">{text}</span>
            )}
            <div className="shrink-0">{children}</div>
        </div>
    );
}

/** "Trục XYZ" on/off, the body to read, and its X, Y, Z in AU. */
function AxesReadout({
    at,
    axes,
    onAxes,
    selected,
    onSelect,
    names,
}: {
    at: Date;
    axes: boolean;
    onAxes: (v: boolean) => void;
    selected: BodyId;
    onSelect: (id: BodyId) => void;
    names: Record<BodyId, string>;
}) {
    const { t, locale } = useLanguage();
    const nf = useMemo(() => new Intl.NumberFormat(locale, { minimumFractionDigits: 2, maximumFractionDigits: 2, signDisplay: 'negative' }), [locale]);
    const p = bodyPosition(selected, at);
    const cells: [string, number][] = [
        ['X', p.x],
        ['Y', p.y],
        ['Z', p.z],
        [t('j2.table.dist'), distance(p)],
    ];
    return (
        <>
            <ControlRow label={t('j2.axes.toggle')}>
                <button
                    type="button"
                    role="switch"
                    aria-checked={axes}
                    aria-label={t('j2.axes.toggle')}
                    onClick={() => onAxes(!axes)}
                    className="-ml-2 inline-flex h-11 w-16 items-center justify-center self-start rounded-full @min-[18rem]:-mr-1 @min-[18rem]:ml-0 @min-[18rem]:self-auto focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-600"
                >
                    <span className={`relative inline-block h-7 w-12 rounded-full transition-colors ${axes ? 'bg-blue-600' : 'bg-stone-300 dark:bg-white/20'}`}>
                        <span className={`absolute top-0.5 h-6 w-6 rounded-full bg-white shadow transition-[left] motion-reduce:transition-none ${axes ? 'left-[1.375rem]' : 'left-0.5'}`} />
                    </span>
                </button>
            </ControlRow>
            <ControlRow label={t('j2.axes.body')} htmlFor="j2-body">
                <div className="relative min-w-0">
                    <select
                        id="j2-body"
                        value={selected}
                        onChange={(e) => onSelect(e.target.value as BodyId)}
                        className="h-11 w-full appearance-none rounded-xl @min-[18rem]:w-44 @min-[24rem]:w-48 border border-border_detail bg-color_sec pl-3 pr-9 text-base font-medium text-color_text sm:w-48"
                    >
                        {BY_DISTANCE.map((id) => (
                            <option key={id} value={id}>
                                {names[id]}
                            </option>
                        ))}
                    </select>
                    <svg aria-hidden viewBox="0 0 20 20" className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-color_text_sec">
                        <path d="M5 7.5 10 12.5 15 7.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                </div>
            </ControlRow>
            <div className="px-3 py-3 sm:px-4" aria-live="polite">
                {selected === 'sun' ? (
                    <p className="text-sm text-color_text">{t('j2.axes.origin')}</p>
                ) : (
                    <>
                        <p className="sr-only">{t('j2.axes.picked', { name: names[selected], x: nf.format(p.x), y: nf.format(p.y), z: nf.format(p.z), d: nf.format(distance(p)) })}</p>
                        <dl aria-hidden className="grid grid-cols-2 gap-1.5 @min-[26rem]:grid-cols-4">
                            {cells.map(([k, v], i) => (
                                <div key={k} className={`min-w-0 rounded-xl px-2 py-1.5 ${i === 3 ? 'bg-blue-600/10' : 'bg-black/[.04] dark:bg-white/[.06]'}`}>
                                    <dt className="truncate text-[11px] font-medium text-color_text_sec">{k}</dt>
                                    <dd className="truncate text-sm font-semibold tabular-nums text-color_text">
                                        {nf.format(v)} <span className="text-[11px] font-normal text-color_text_sec">AU</span>
                                    </dd>
                                </div>
                            ))}
                        </dl>
                    </>
                )}
            </div>
        </>
    );
}

/** "Thật" / "Dễ nhìn" as one segmented control. */
function ModeSwitch({ mode, onChange }: { mode: DistanceMode; onChange: (m: DistanceMode) => void }) {
    const { t } = useLanguage();
    return (
        <div role="radiogroup" aria-label={t('j2.mode.label')} className="grid grid-cols-2 rounded-full bg-black/[.06] p-1 @min-[18rem]:inline-grid dark:bg-white/10">
            {(['true', 'easy'] as const).map((m) => (
                <button
                    key={m}
                    type="button"
                    role="radio"
                    aria-checked={mode === m}
                    onClick={() => onChange(m)}
                    className={`h-11 min-w-[5rem] whitespace-nowrap rounded-full px-3 text-sm font-semibold transition-colors ${mode === m ? 'bg-blue-600 text-white shadow-sm' : 'text-color_text_sec hover:text-color_text'}`}
                >
                    {m === 'true' ? t('j2.mode.true') : t('j2.mode.easy')}
                </button>
            ))}
        </div>
    );
}

function TimeControls({
    offset,
    setOffset,
    playing,
    setPlaying,
    dateText,
}: {
    offset: number;
    setOffset: (f: (o: number) => number) => void;
    playing: boolean;
    setPlaying: (f: (p: boolean) => boolean) => void;
    dateText: string;
}) {
    const { t } = useLanguage();
    const days = Math.round(offset);
    const btn = 'flex min-h-11 items-center justify-center rounded-xl border border-border_detail px-2 text-center text-sm leading-tight font-medium text-color_text hover:bg-color_hover disabled:opacity-40 disabled:hover:bg-transparent';
    const clamp = (v: number) => Math.max(-RANGE_DAYS, Math.min(RANGE_DAYS, v));
    return (
        <div className="@container rounded-2xl border border-border_detail p-3 sm:p-4">
            <label htmlFor="j2-time" className="flex flex-wrap items-baseline justify-between gap-2 text-sm">
                <span className="font-medium text-color_text">{t('j2.time.label')}</span>
                <span className="tabular-nums text-color_text_sec">
                    {dateText}
                    {days !== 0 ? ` · ${t('j2.time.offset', { n: days > 0 ? `+${days}` : days })}` : ''}
                </span>
            </label>
            <input
                id="j2-time"
                type="range"
                min={-RANGE_DAYS}
                max={RANGE_DAYS}
                step={1}
                value={days}
                onChange={(e) => {
                    setPlaying(() => false);
                    setOffset(() => Number(e.target.value));
                }}
                className="mt-2 h-11 w-full accent-blue-600"
            />
            <div className="mt-1 grid grid-cols-2 gap-2 @min-[26rem]:grid-cols-4">
                <button type="button" className={btn} onClick={() => setOffset((o) => clamp(o - 30))}>
                    {t('j2.time.back')}
                </button>
                <button
                    type="button"
                    className="flex min-h-11 items-center justify-center rounded-xl bg-blue-600 px-2 text-sm font-semibold text-white hover:bg-blue-700"
                    onClick={() => setPlaying((p) => !p)}
                    aria-pressed={playing}
                >
                    {playing ? `❚❚ ${t('j2.time.pause')}` : `▶ ${t('j2.time.play')}`}
                </button>
                <button type="button" className={btn} onClick={() => setOffset((o) => clamp(o + 30))}>
                    {t('j2.time.forward')}
                </button>
                <button
                    type="button"
                    className={btn}
                    onClick={() => {
                        setPlaying(() => false);
                        setOffset(() => 0);
                    }}
                    disabled={offset === 0}
                >
                    {t('j2.time.today')}
                </button>
            </div>
        </div>
    );
}

function CoordTable({ at, states, names }: { at: Date; states: Record<BodyId, BodyState>; names: Record<BodyId, string> }) {
    const { t, locale } = useLanguage();
    const nf = useMemo(() => new Intl.NumberFormat(locale, { minimumFractionDigits: 2, maximumFractionDigits: 2, signDisplay: 'negative' }), [locale]);
    const km = useMemo(() => new Intl.NumberFormat(locale, { maximumFractionDigits: 0 }), [locale]);
    return (
        <section className={card}>
            <h2 className="font-semibold text-color_text">{t('j2.table.title')}</h2>
            <div className="-mx-1 mt-2 overflow-x-auto">
                <table className="w-full text-left text-xs tabular-nums sm:text-sm">
                    <thead className="text-color_text_sec">
                        <tr>
                            <th scope="col" className="px-1 py-1 font-medium">
                                {t('j2.table.body')}
                            </th>
                            <th scope="col" className="px-1 py-1 text-right font-medium">
                                X
                            </th>
                            <th scope="col" className="px-1 py-1 text-right font-medium">
                                Y
                            </th>
                            <th scope="col" className="px-1 py-1 text-right font-medium">
                                Z
                            </th>
                            <th scope="col" className="px-1 py-1 text-right font-medium">
                                {t('j2.table.dist')}
                            </th>
                        </tr>
                    </thead>
                    <tbody className="text-color_text">
                        {BY_DISTANCE.map((id) => {
                            const p = bodyPosition(id, at);
                            const st = states[id];
                            return (
                                <tr key={id} className={`border-t border-border_detail ${isOwned(st) ? '' : 'text-color_text_sec'}`}>
                                    <th scope="row" className="max-w-[7.5rem] px-1 py-1.5 font-medium sm:max-w-none">
                                        <span className="block truncate">
                                            <span className="text-color_text_sec">{stageNumber(id)}·</span> {names[id]}
                                        </span>
                                        <StateBadge state={st} id={id} />
                                    </th>
                                    <td className="px-1 py-1.5 text-right">{nf.format(p.x)}</td>
                                    <td className="px-1 py-1.5 text-right">{nf.format(p.y)}</td>
                                    <td className="px-1 py-1.5 text-right">{nf.format(p.z)}</td>
                                    <td className="px-1 py-1.5 text-right">
                                        {id === 'moon' ? <span className="text-[11px] leading-tight sm:text-xs">{t('j2.table.moon', { km: km.format(distance(moonFromEarth(at)) * AU_KM) })}</span> : `${nf.format(distance(p))}`}
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
            <p className="mt-2 text-xs text-color_text_sec">{t('j2.table.source')}</p>
        </section>
    );
}
