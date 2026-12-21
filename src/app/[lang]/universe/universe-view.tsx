'use client';

/**
 * N9 · `/universe` after J4 (H6): "các nhóm đang ở chặng nào".
 *  - The 10-stage road with how many ships are on each stage (everyone sees it, signed in
 *    or not; totals only).
 *  - Signed in: friend groups that turned the map on, with their stamps and stage; the
 *    selected one's card (visit, heart) and Hành tinh tuần. A family group never shows.
 * No coordinates, no themes, no member names or emails. Rules: docs/nghiep-vu/15 and 23.
 */

import Link from '@/src/components/locale-link';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSession } from 'next-auth/react';
import { FaHeart } from 'react-icons/fa';
import { useLanguage } from '@/src/context/languageContext';
import type { TranslationKey } from '@/src/constants/translations';
import { STAGE_COUNT } from '@/src/lib/journey/stages';
import { UNIVERSE_SORTS, type PublicPlanet, type UniversePage, type UniverseSort, type UniverseStops } from '@/src/lib/universe/rules';
import { HeartButton } from '@/src/components/universe/heart-button';
import { StageRoad, Stamps, useStopName } from '@/src/components/universe/stage-road';
import { UniverseNotice, api, card, primary, secondary, useUniverseError } from '@/src/components/universe/shared';

const SORT_LABEL: Record<UniverseSort, TranslationKey> = {
    stage: 'j4.universe.sort.stage',
    new: 'universe.sort.new',
    hearts: 'universe.sort.hearts',
};

function Where({ p }: { p: Pick<PublicPlanet, 'stage'> }) {
    const { t } = useLanguage();
    const name = useStopName();
    return <>{p.stage > STAGE_COUNT ? name(p.stage) : t('j4.universe.stage', { n: p.stage, name: name(p.stage) })}</>;
}

function Stats({ p }: { p: PublicPlanet }) {
    const { t } = useLanguage();
    return (
        <span className="text-sm text-color_text_sec">
            {p.members === null ? t('universe.membersFew') : t('universe.members', { n: p.members })} · {t('universe.hearts', { n: p.hearts })}
        </span>
    );
}

export function UniverseView() {
    const { t } = useLanguage();
    const { status } = useSession();
    const errorText = useUniverseError();
    /** null while loading, false when the totals could not be read (the rest of the page still works). */
    const [road, setRoad] = useState<UniverseStops | null | false>(null);
    const [sort, setSort] = useState<UniverseSort | null>(null);
    const [data, setData] = useState<UniversePage | null>(null);
    const [planets, setPlanets] = useState<PublicPlanet[]>([]);
    const [selected, setSelected] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        let live = true;
        void api<UniverseStops>('/api/universe/stages').then((r) => live && setRoad(r.ok && Array.isArray(r.data.stops) ? r.data : false));
        return () => {
            live = false;
        };
    }, []);

    const load = useCallback(async (s: UniverseSort | null, page: number) => {
        setLoading(true);
        setError(null);
        const r = await api<UniversePage>(`/api/universe?page=${page}${s ? `&sort=${s}` : ''}`);
        setLoading(false);
        if (!r.ok) return setError(errorText(r.data.code));
        setData(r.data);
        setSort(r.data.sort);
        setPlanets((old) => (page === 1 ? r.data.planets : [...old, ...r.data.planets.filter((p) => !old.some((o) => o.id === p.id))]));
        if (page === 1) setSelected(r.data.planets.find((p) => !p.mine)?.id ?? r.data.planets[0]?.id ?? null);
        // errorText changes with the language only; the list does not need to reload for it.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    useEffect(() => {
        if (status === 'authenticated') void load(null, 1);
    }, [status, load]);

    const current = useMemo(() => planets.find((p) => p.id === selected) ?? null, [planets, selected]);

    const given = (id: string) => (heartsLeft: number, hearts: number) => {
        setPlanets((list) => list.map((p) => (p.id === id ? { ...p, hearted: true, hearts } : p)));
        setData((d) => (d ? { ...d, heartsLeft } : d));
    };

    const pick = (id: string) => {
        setSelected(id);
        // On a phone the card sits above the list: bring it into view.
        if (window.matchMedia('(max-width: 1023px)').matches) document.getElementById('uv-card')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    };

    // While the session loads, lay out the guest view unseen so the footer does not jump (CLS, L7).
    const sessionLoading = status === 'loading';

    return (
        <div className={`container mx-auto max-w-6xl px-4 py-6${sessionLoading ? ' invisible' : ''}`} aria-hidden={sessionLoading || undefined}>
            <h1 className="text-2xl font-bold text-color_text sm:text-3xl">{t('universe.title')}</h1>
            <p className="mt-1 max-w-3xl text-sm text-color_text_sec">{t('j4.universe.intro')}</p>

            {road === false ? null : (
                <div className="mt-4">
                    {road ? <StageRoad stops={road.stops} ships={road.ships} /> : <div aria-busy="true" className="h-[532px] animate-pulse rounded-2xl bg-color_sec sm:h-[326px] lg:h-[262px]" />}
                </div>
            )}

            {status !== 'authenticated' ? (
                <UniverseNotice text={t('j4.universe.signIn')} signIn next="/universe" />
            ) : error && !data ? (
                <UniverseNotice text={error} retry={() => void load(sort, 1)} />
            ) : !data ? null : (
                <>
                    <div className="mt-6 flex flex-wrap items-end justify-between gap-2">
                        <div>
                            <h2 className="text-lg font-bold text-color_text">{t('j4.universe.groupsTitle')}</h2>
                            <p className="text-xs text-color_text_sec">{t('j4.universe.groupsNote')}</p>
                        </div>
                        <span className="text-xs text-color_text_sec">{t('universe.heartsLeft', { n: data.heartsLeft })}</span>
                    </div>
                    <div className="-mx-4 mt-3 flex gap-2 overflow-x-auto px-4 pb-1" role="tablist" aria-label={t('universe.sortLabel')}>
                        {UNIVERSE_SORTS.map((s) => (
                            <button
                                key={s}
                                type="button"
                                role="tab"
                                aria-selected={sort === s}
                                onClick={() => void load(s, 1)}
                                className={`min-h-11 flex-none rounded-full px-4 text-sm font-semibold ${sort === s ? 'bg-blue-600 text-white' : 'border border-border_detail text-color_text hover:bg-color_hover'}`}
                            >
                                {t(SORT_LABEL[s])}
                            </button>
                        ))}
                    </div>

                    {planets.length === 0 ? (
                        <div className={`${card} mt-4 text-center`}>
                            <p className="text-color_text">{t('j4.universe.empty')}</p>
                            <p className="mt-1 text-sm text-color_text_sec">{t('universe.emptyHint')}</p>
                            <div className="mt-4 flex flex-wrap justify-center gap-3">
                                <Link href="/friends" className={primary}>{t('universe.myGroups')}</Link>
                                <Link href="/play" className={secondary}>{t('universe.play')}</Link>
                            </div>
                        </div>
                    ) : (
                        <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1fr)_360px]">
                            {/* Phone: the selected group and Hành tinh tuần first, then the list. */}
                            <div className="order-first flex min-w-0 flex-col gap-4 lg:order-none lg:col-start-2 lg:row-start-1">
                                {current ? (
                                    <section id="uv-card" aria-label={current.name} className={card}>
                                        <h3 className="truncate text-lg font-bold text-color_text">
                                            {current.name}
                                            {current.mine ? <span className="ml-1 text-xs font-normal text-amber-600">({t('universe.you')})</span> : null}
                                        </h3>
                                        <p className="mt-0.5 text-sm font-medium text-color_text"><Where p={current} /></p>
                                        <Stamps done={current.done} className="mt-2" />
                                        <div className="mt-1"><Stats p={current} /></div>
                                        <div className="mt-3 flex flex-col gap-2 sm:flex-row lg:flex-col xl:flex-row">
                                            <Link href={`/universe/${current.id}`} className={`${primary} flex-1`}>{t('universe.visit')}</Link>
                                            <HeartButton key={current.id} planet={current} heartsLeft={data.heartsLeft} onGiven={given(current.id)} />
                                        </div>
                                    </section>
                                ) : null}

                                {data.week.length ? (
                                    <section aria-labelledby="uv-week" className={card}>
                                        <h3 id="uv-week" className="text-lg font-bold text-color_text">{t('universe.week')}</h3>
                                        <p className="text-xs text-color_text_sec">{t('universe.weekNote')}</p>
                                        <ol className="mt-2 divide-y divide-border_detail">
                                            {data.week.map((w) => (
                                                <li key={w.planet.id}>
                                                    <Link href={`/universe/${w.planet.id}`} className="flex min-h-11 items-center gap-3 py-2">
                                                        <span className="w-4 text-center font-bold text-color_text_sec">{w.rank}</span>
                                                        <span className="min-w-0 flex-1">
                                                            <span className="block truncate font-semibold text-color_text">{w.planet.name}</span>
                                                            <span className="block truncate text-xs text-color_text_sec"><Where p={w.planet} /></span>
                                                        </span>
                                                        <span className="flex items-center gap-1 text-sm font-semibold text-rose-600">
                                                            <FaHeart aria-hidden /> {w.hearts}
                                                        </span>
                                                    </Link>
                                                </li>
                                            ))}
                                        </ol>
                                    </section>
                                ) : null}
                                <p className="text-xs text-color_text_sec">{t('universe.heartNote')}</p>
                            </div>

                            <section aria-label={t('j4.universe.groupsTitle')} className="min-w-0 lg:col-start-1 lg:row-start-1">
                                <ul className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
                                    {planets.map((p) => (
                                        <li key={p.id} className="min-w-0">
                                            <button
                                                type="button"
                                                onClick={() => pick(p.id)}
                                                aria-pressed={p.id === selected}
                                                className={`flex h-full min-h-11 w-full flex-col items-start gap-1 rounded-2xl border p-3 text-left ${p.id === selected ? 'border-blue-500 bg-color_hover' : 'border-border_detail bg-color_sec hover:border-blue-400'} ${p.astro ? 'ring-2 ring-amber-400/80' : ''}`}
                                            >
                                                <span className="flex w-full min-w-0 items-center gap-2">
                                                    <span className="min-w-0 flex-1 truncate font-semibold text-color_text">
                                                        {p.name}
                                                        {p.mine ? <span className="ml-1 text-xs font-normal text-amber-600">({t('universe.you')})</span> : null}
                                                    </span>
                                                    <span className="flex flex-none items-center gap-1 text-xs text-rose-600">
                                                        <FaHeart aria-hidden /> {p.hearts}
                                                    </span>
                                                </span>
                                                <span className="block w-full truncate text-xs text-color_text_sec"><Where p={p} /></span>
                                                <Stamps done={p.done} />
                                                {p.astro ? <span className="text-xs font-medium text-amber-600 dark:text-amber-400">🔭 {t('astro.frame')}</span> : null}
                                            </button>
                                        </li>
                                    ))}
                                </ul>
                                {planets.length < data.total ? (
                                    <button type="button" disabled={loading} onClick={() => void load(sort, data.page + 1)} className={`${secondary} mt-3 w-full`}>
                                        {t('universe.more')}
                                    </button>
                                ) : null}
                                {error ? <p role="alert" className="mt-2 text-sm text-rose-600">{error}</p> : null}
                            </section>
                        </div>
                    )}
                </>
            )}
        </div>
    );
}
