'use client';

/**
 * N9 · `/universe`: the 9K map, the selected planet's card, Hành tinh tuần and the list
 * of planets on this page (60 at a time). Only friend groups that turned the map on;
 * no member names or emails anywhere. Rules: docs/nghiep-vu/15-vu-tru-9k.md.
 */

import Link from 'next/link';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSession } from 'next-auth/react';
import { FaHeart } from 'react-icons/fa';
import { useLanguage } from '@/src/context/languageContext';
import type { TranslationKey } from '@/src/constants/translations';
import { UNIVERSE_SORTS, type PublicPlanet, type UniversePage, type UniverseSort } from '@/src/lib/universe/rules';
import { UniverseMap } from '@/src/components/universe/universe-map';
import { PlanetThumb } from '@/src/components/universe/planet-thumb';
import { HeartButton } from '@/src/components/universe/heart-button';
import { Coords, UniverseNotice, api, card, primary, secondary, useUniverseError } from '@/src/components/universe/shared';

const SORT_LABEL: Record<UniverseSort, TranslationKey> = {
    near: 'universe.sort.near',
    new: 'universe.sort.new',
    level: 'universe.sort.level',
    hearts: 'universe.sort.hearts',
};

function Stats({ p }: { p: PublicPlanet }) {
    const { t } = useLanguage();
    return (
        <span className="text-sm text-color_text_sec">
            {t('universe.level', { n: p.level })} · {p.members === null ? t('universe.membersFew') : t('universe.members', { n: p.members })} ·{' '}
            {t('universe.hearts', { n: p.hearts })}
        </span>
    );
}

export function UniverseView() {
    const { t } = useLanguage();
    const { status } = useSession();
    const errorText = useUniverseError();
    const [sort, setSort] = useState<UniverseSort | null>(null);
    const [data, setData] = useState<UniversePage | null>(null);
    const [planets, setPlanets] = useState<PublicPlanet[]>([]);
    const [selected, setSelected] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);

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
        // On a phone the card sits under the map: bring it into view.
        if (window.matchMedia('(max-width: 1023px)').matches) document.getElementById('uv-card')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    };

    if (status === 'loading') return null;

    return (
        <div className="container mx-auto max-w-6xl px-4 py-6">
            <h1 className="text-2xl font-bold text-color_text sm:text-3xl">{t('universe.title')}</h1>
            <p className="mt-1 max-w-2xl text-sm text-color_text_sec">{t('universe.intro')}</p>

            {status !== 'authenticated' ? (
                <UniverseNotice text={t('universe.signIn')} signIn next="/universe" />
            ) : error && !data ? (
                <UniverseNotice text={error} retry={() => void load(sort, 1)} />
            ) : !data ? null : (
                <>
                    <div className="-mx-4 mt-4 flex gap-2 overflow-x-auto px-4 pb-1" role="tablist" aria-label={t('universe.sortLabel')}>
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
                            <p className="text-color_text">{t('universe.empty')}</p>
                            <p className="mt-1 text-sm text-color_text_sec">{t('universe.emptyHint')}</p>
                            <div className="mt-4 flex flex-wrap justify-center gap-3">
                                <Link href="/friends" className={primary}>{t('universe.myGroups')}</Link>
                                <Link href="/play" className={secondary}>{t('universe.play')}</Link>
                            </div>
                        </div>
                    ) : (
                        <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1fr)_380px]">
                            <div className="min-w-0">
                                <UniverseMap planets={planets} selected={selected} onSelect={pick} />
                            </div>

                            <div className="flex min-w-0 flex-col gap-4">
                                {current ? (
                                    <section id="uv-card" aria-label={current.name} className={card}>
                                        <div className="flex items-center gap-3">
                                            <PlanetThumb theme={current.theme} size={72} eager />
                                            <div className="min-w-0">
                                                <h2 className="truncate text-lg font-bold text-color_text">{current.name}</h2>
                                                <Coords x={current.x} y={current.y} z={current.z} />
                                                <div className="mt-1"><Stats p={current} /></div>
                                            </div>
                                        </div>
                                        <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                                            <Link href={`/universe/${current.id}`} className={`${primary} flex-1`}>{t('universe.visit')}</Link>
                                            <HeartButton key={current.id} planet={current} heartsLeft={data.heartsLeft} onGiven={given(current.id)} />
                                        </div>
                                    </section>
                                ) : null}

                                {data.week.length ? (
                                    <section aria-labelledby="uv-week" className={card}>
                                        <h2 id="uv-week" className="text-lg font-bold text-color_text">{t('universe.week')}</h2>
                                        <p className="text-xs text-color_text_sec">{t('universe.weekNote')}</p>
                                        <ol className="mt-2 divide-y divide-border_detail">
                                            {data.week.map((w) => (
                                                <li key={w.planet.id}>
                                                    <Link href={`/universe/${w.planet.id}`} className="flex min-h-11 items-center gap-3 py-2">
                                                        <span className="w-4 text-center font-bold text-color_text_sec">{w.rank}</span>
                                                        <PlanetThumb theme={w.planet.theme} size={40} />
                                                        <span className="min-w-0 flex-1">
                                                            <span className="block truncate font-semibold text-color_text">{w.planet.name}</span>
                                                            <span className="block text-xs tabular-nums text-color_text_sec">({w.planet.x}, {w.planet.y}, {w.planet.z})</span>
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

                                <section aria-labelledby="uv-list" className={card}>
                                    <div className="flex items-baseline justify-between gap-2">
                                        <h2 id="uv-list" className="text-lg font-bold text-color_text">{t('universe.list')}</h2>
                                        <span className="text-xs text-color_text_sec">{t('universe.heartsLeft', { n: data.heartsLeft })}</span>
                                    </div>
                                    <ul className="mt-2 max-h-[28rem] divide-y divide-border_detail overflow-y-auto">
                                        {planets.map((p) => (
                                            <li key={p.id}>
                                                <button
                                                    type="button"
                                                    onClick={() => pick(p.id)}
                                                    aria-pressed={p.id === selected}
                                                    className={`flex min-h-11 w-full items-center gap-3 rounded-lg px-1 py-2 text-left ${p.id === selected ? 'bg-color_hover' : ''}`}
                                                >
                                                    <PlanetThumb theme={p.theme} size={40} />
                                                    <span className="min-w-0 flex-1">
                                                        <span className="block truncate font-semibold text-color_text">
                                                            {p.name}
                                                            {p.mine ? <span className="ml-1 text-xs font-normal text-amber-600">({t('universe.you')})</span> : null}
                                                        </span>
                                                        <span className="block text-xs tabular-nums text-color_text_sec">
                                                            ({p.x}, {p.y}, {p.z}) · {t('universe.level', { n: p.level })}
                                                        </span>
                                                    </span>
                                                    <span className="flex items-center gap-1 text-xs text-rose-600">
                                                        <FaHeart aria-hidden /> {p.hearts}
                                                    </span>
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
                                <p className="text-xs text-color_text_sec">{t('universe.heartNote')}</p>
                            </div>
                        </div>
                    )}
                </>
            )}
        </div>
    );
}
