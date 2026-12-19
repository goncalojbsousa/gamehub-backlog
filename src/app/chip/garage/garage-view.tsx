'use client';

/**
 * Garage của Chíp (docs/nghiep-vu/44-he-vat-pham-chip.md §5): see every item, what is owned,
 * what is in use, and exactly how to earn the rest; try anything on; use what you own.
 *
 * Data: GET /api/player/me (already loaded by PlayerProvider) and GET /api/journey (useJourney),
 * plus this device's rounds of Xe ủi tuyết. Ownership is worked out on every render
 * (src/lib/chip-items/unlock.ts); only the loadout is kept, in IndexedDB `meta`, and sent
 * through the outbox as a `chip_loadout` event. No other request, nothing outside Game9K.
 */

import Link from 'next/link';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useOptionalPlayer } from '@/src/context/playerContext';
import { useJourney } from '@/src/components/journey/hub/use-journey';
import { getMeta, readGameStat, setMeta } from '@/src/lib/player/record';
import { vnDay } from '@/src/lib/player/ids';
import { ITEMS, ITEM_BY_ID, SNOW_PLOW_GAME, TABS, tabOf, type ItemDef, type Tab } from '@/src/lib/chip-items/catalog';
import {
    activeUnlock,
    cleanLoadout,
    DEFAULT_LOADOUT,
    LOADOUT_EVENT,
    loadoutKey,
    loadoutProps,
    ownedIds,
    progressOf,
    toggleItem,
    type ItemFacts,
    type Loadout,
} from '@/src/lib/chip-items/unlock';
import { factsFrom } from '@/src/lib/chip-items/facts';
import { fill, useGarageCopy, type GarageCopy } from './copy';

const ART = '/brand/chip-items';
const card = 'rounded-lg border border-border_detail bg-color_sec';

/** The condition of an item in words, with the season's "later" way once the season is over. */
function conditionText(c: GarageCopy, item: ItemDef, f: ItemFacts): string {
    const u = activeUnlock(item, f);
    switch (u.kind) {
        case 'start':
            return c.unlock.start;
        case 'level':
            return fill(c.unlock.level, { n: u.level });
        case 'stagePercent':
            return fill(c.unlock.stagePercent, { n: u.percent });
        case 'stageDone':
            return fill(c.unlock.stageDone, { n: u.stage, planet: c.planets[u.stage - 1] });
        case 'streak':
            return fill(c.unlock.streak, { n: u.days });
        case 'games':
            return fill(c.unlock.games, { n: u.count });
        case 'bests':
            return fill(c.unlock.bests, { n: u.count });
        case 'gameRounds':
            return fill(c.unlock.gameRounds, { n: u.rounds });
        case 'season':
            return fill(c.unlock[u.season], { n: u.need });
    }
}

/** The always-open way of a season item, shown under its season condition. */
function laterText(c: GarageCopy, item: ItemDef, f: ItemFacts): string | null {
    const u = item.unlock;
    if (u.kind !== 'season') return null;
    if (f.today > u.until) return null; // already shown as the main condition
    return fill(c.later, { cond: conditionText(c, { ...item, unlock: u.later }, f) });
}

/** Placeholder outline of a vehicle until PR #187's drawing lands: tinted by the paint, plainly dashed. */
function PendingVehicle({ kind, paint }: { kind: 'ship9k' | 'car9k' | 'plow'; paint: [string, string] }) {
    const dash = { fill: 'none', stroke: '#64748B', strokeWidth: 3, strokeDasharray: '7 7', strokeLinejoin: 'round' as const };
    return (
        <svg viewBox="0 0 200 240" className="absolute inset-0 h-full w-full" aria-hidden>
            {kind === 'ship9k' ? (
                <>
                    <path d="M72 190V60Q72 30 100 18Q128 30 128 60V190Z" fill={paint[0]} opacity={0.75} />
                    <path d="M72 150H128V164H72Z" fill={paint[1]} opacity={0.8} />
                    <path d="M72 190V60Q72 30 100 18Q128 30 128 60V190Z" {...dash} />
                </>
            ) : kind === 'car9k' ? (
                <>
                    <rect x="34" y="132" width="132" height="46" rx="12" fill={paint[0]} opacity={0.75} />
                    <rect x="34" y="166" width="132" height="8" fill={paint[1]} opacity={0.8} />
                    <rect x="34" y="132" width="132" height="46" rx="12" {...dash} />
                    {[54, 100, 146].map((x) => (
                        <circle key={x} cx={x} cy={192} r={14} {...dash} />
                    ))}
                </>
            ) : (
                <>
                    <rect x="66" y="128" width="100" height="50" rx="10" fill={paint[0]} opacity={0.75} />
                    <rect x="66" y="164" width="100" height="8" fill={paint[1]} opacity={0.8} />
                    <rect x="66" y="128" width="100" height="50" rx="10" {...dash} />
                    <path d="M66 142L26 130V196L66 182" {...dash} />
                    {[92, 142].map((x) => (
                        <circle key={x} cx={x} cy={194} r={14} {...dash} />
                    ))}
                </>
            )}
        </svg>
    );
}

/** Where a decal sits on each vehicle (percent of the 200 × 240 box). */
const DECAL_AT: Record<string, { left: string; top: string }> = {
    ship9k: { left: '50%', top: '40%' },
    car9k: { left: '50%', top: '64%' },
    plow: { left: '58%', top: '63%' },
};

export function GarageView() {
    const c = useGarageCopy();
    const player = useOptionalPlayer();
    const playerId = player?.identity?.playerId ?? null;
    const { data: journey, state } = useJourney({ kind: 'me' });
    const [plowRounds, setPlowRounds] = useState(0);
    const [saved, setSaved] = useState<unknown>(null);
    const [tab, setTab] = useState<Tab>('chip');
    const [trying, setTrying] = useState<string | null>(null);
    const [today] = useState(() => vnDay());
    const stageRef = useRef<HTMLElement>(null);

    // This device's rounds of Xe ủi tuyết, and the saved loadout.
    useEffect(() => {
        if (!playerId) return;
        let live = true;
        readGameStat(playerId, SNOW_PLOW_GAME)
            .then((s) => live && setPlowRounds(s?.rounds ?? 0))
            .catch(() => undefined);
        getMeta<unknown>(loadoutKey(playerId))
            .then((raw) => live && setSaved(raw))
            .catch(() => undefined);
        return () => {
            live = false;
        };
    }, [playerId]);

    const facts = useMemo(
        () => factsFrom(player?.progress ?? null, journey, { [SNOW_PLOW_GAME]: plowRounds }, today),
        [player?.progress, journey, plowRounds, today]
    );
    const owned = useMemo(() => ownedIds(facts), [facts]);
    const loadout = useMemo(() => cleanLoadout(saved ?? DEFAULT_LOADOUT, owned), [saved, owned]);

    const wear = useCallback(
        (id: string) => {
            const next = toggleItem(loadout, id, owned);
            if (next === loadout) return;
            setSaved(next);
            if (playerId) void setMeta(loadoutKey(playerId), next).catch(() => undefined);
            void player?.record({ kind: 'track', name: LOADOUT_EVENT, props: loadoutProps(next) });
        },
        [loadout, owned, playerId, player]
    );

    const onTile = (item: ItemDef) => {
        if (owned.has(item.id) && item.slot) {
            setTrying(null);
            wear(item.id);
        } else {
            const next = trying === item.id ? null : item.id;
            setTrying(next);
            // Phones: the stage is above the grid; bring it into view so the try-on is seen.
            const el = stageRef.current;
            if (next && el && window.matchMedia('(max-width: 1023px)').matches && el.getBoundingClientRect().bottom < 80) {
                el.scrollIntoView({ block: 'start', behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
            }
        }
    };

    // What the stage shows: the loadout, with the item being tried on put in its place.
    const tried = trying ? ITEM_BY_ID.get(trying) : undefined;
    const view: Loadout = tried?.slot ? { ...loadout, [tried.slot]: tried.id } : loadout;
    const vehicle = (view.vehicle ?? 'ship9k') as 'ship9k' | 'car9k' | 'plow';
    const paint = (ITEM_BY_ID.get(view.paint ?? '')?.colors ?? ['#F8FAFC', '#2563EB']) as [string, string];
    const parts = ITEMS.filter((i) => i.kind === 'shipPart' && (i.stage ?? 1) >= 2 && (owned.has(i.id) || i.id === trying));
    const hullBuilt = ITEMS.filter((i) => i.kind === 'shipPart' && i.stage === 1 && owned.has(i.id)).length;
    const shelf = ITEMS.filter((i) => i.kind === 'display' && (owned.has(i.id) || i.id === trying));
    const chipLayers: string[] = [];
    const back = view.back ? ITEM_BY_ID.get(view.back) : undefined;
    if (back) chipLayers.push(`${back.id}.svg`);
    chipLayers.push('chip-base.svg');
    if (back?.strap) chipLayers.push(`${back.id}-strap.svg`);
    for (const slot of ['neck', 'face', 'head'] as const) {
        const id = view[slot];
        if (id && id !== 'scarf-blue') chipLayers.push(`${id}.svg`);
    }

    const list = ITEMS.filter((i) => tabOf(i) === tab);
    const ownedCount = ITEMS.filter((i) => owned.has(i.id)).length;
    const loading = !player?.identity || state === 'loading';
    const guest = player?.identity?.kind !== 'account';

    return (
        <div className="mx-auto w-full max-w-[1680px] px-4 pb-10 lg:px-6 2xl:px-8">
            <header className="mt-2 flex flex-wrap items-end justify-between gap-x-4 gap-y-1">
                <div className="min-w-0">
                    <h1 className="text-2xl font-bold text-color_text sm:text-3xl">{c.title}</h1>
                    <p className="mt-1 max-w-3xl text-sm text-color_text_sec">{c.lead}</p>
                </div>
                <p className="text-sm font-semibold text-color_text" aria-live="polite">
                    {fill(c.countOwned, { have: ownedCount, total: ITEMS.length })}
                </p>
            </header>

            <div className="mt-4 flex flex-col gap-4 lg:grid lg:grid-cols-[minmax(0,26rem)_minmax(0,1fr)] lg:items-start xl:grid-cols-[minmax(0,32rem)_minmax(0,1fr)]">
                {/* Stage: Chíp and the vehicle as they look now (or with the item being tried on). */}
                <section ref={stageRef} className={`${card} scroll-mt-24 overflow-hidden lg:sticky lg:top-24`} aria-label={c.stage.chip}>
                    <div className="grid grid-cols-2 bg-gradient-to-b from-sky-100 to-sky-50 dark:from-slate-800 dark:to-slate-900">
                        <figure className="relative m-0 p-2">
                            <div className="relative mx-auto aspect-[196/206] w-full max-w-[15rem]">
                                {chipLayers.map((f) => (
                                    // eslint-disable-next-line @next/next/no-img-element
                                    <img key={f} src={`${ART}/${f}`} alt="" width={196} height={206} decoding="async" className="absolute inset-0 h-full w-full" />
                                ))}
                            </div>
                            <figcaption className="sr-only">{c.stage.chip}</figcaption>
                        </figure>
                        <figure className="relative m-0 p-2">
                            <div className="relative mx-auto aspect-[200/240] w-full max-w-[13rem]">
                                <PendingVehicle kind={vehicle} paint={paint} />
                                {vehicle === 'ship9k' &&
                                    parts.map((p) => (
                                        // eslint-disable-next-line @next/next/no-img-element
                                        <img key={p.id} src={`${ART}/${p.id}.svg`} alt="" width={200} height={240} decoding="async" className="absolute inset-0 h-full w-full" />
                                    ))}
                                {view.decal && (
                                    // eslint-disable-next-line @next/next/no-img-element
                                    <img
                                        src={`${ART}/${view.decal}-icon.svg`}
                                        alt=""
                                        width={40}
                                        height={40}
                                        className="absolute w-[16%] -translate-x-1/2 -translate-y-1/2"
                                        style={DECAL_AT[vehicle]}
                                    />
                                )}
                            </div>
                            <figcaption className="text-center text-xs text-color_text_sec">
                                <span className="font-semibold text-color_text">{c.items[vehicle]?.name}</span>
                                {' · '}
                                {c.pending}
                                {vehicle === 'ship9k' && <span className="block">{fill(c.hullBuilt, { n: hullBuilt })}</span>}
                            </figcaption>
                        </figure>
                    </div>

                    {/* Shelf */}
                    <div className="border-t border-border_detail px-3 py-2">
                        <p className="text-xs font-semibold uppercase tracking-wide text-color_text_sec">{c.stage.shelf}</p>
                        {shelf.length ? (
                            <ul className="mt-1 flex gap-2">
                                {shelf.map((s) => (
                                    <li key={s.id} className={s.id === trying && !owned.has(s.id) ? 'opacity-50' : ''}>
                                        {/* eslint-disable-next-line @next/next/no-img-element */}
                                        <img src={`${ART}/${s.id}-icon.svg`} alt={c.items[s.id]?.name ?? ''} width={48} height={48} className="h-12 w-12" />
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <p className="mt-1 text-xs text-color_text_sec">{c.stage.shelfEmpty}</p>
                        )}
                    </div>

                    {/* What is being tried on, or how to use the garage */}
                    <div className="border-t border-border_detail px-3 py-2 text-sm" aria-live="polite">
                        {tried ? (
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <p className="min-w-0">
                                    <span className="font-semibold text-color_text">
                                        {c.trying}: {c.items[tried.id]?.name}
                                    </span>
                                    <span className="block text-xs text-color_text_sec">
                                        {owned.has(tried.id) ? c.items[tried.id]?.desc : `${c.how}: ${conditionText(c, tried, facts)}`}
                                    </span>
                                </p>
                                <button
                                    type="button"
                                    onClick={() => setTrying(null)}
                                    className="min-h-11 rounded-lg border border-border_detail bg-color_sec px-3 text-sm font-medium text-color_text focus-visible:outline focus-visible:outline-2 focus-visible:outline-color_accent"
                                >
                                    {c.stopTrying}
                                </button>
                            </div>
                        ) : (
                            <p className="text-xs text-color_text_sec">{c.tryHint}</p>
                        )}
                    </div>
                </section>

                {/* Items */}
                <section className="min-w-0">
                    <div role="tablist" aria-label={c.title} className="flex gap-2 overflow-x-auto pb-1">
                        {TABS.map((t) => (
                            <button
                                key={t}
                                type="button"
                                role="tab"
                                aria-selected={tab === t}
                                onClick={() => setTab(t)}
                                className={`min-h-11 shrink-0 rounded-full border px-4 text-sm font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-color_accent ${
                                    tab === t ? 'border-transparent bg-color_reverse text-color_main' : 'border-border_detail bg-color_sec text-color_text'
                                }`}
                            >
                                {c.tabs[t]}
                            </button>
                        ))}
                    </div>

                    {loading ? (
                        <p className="mt-4 text-sm text-color_text_sec">{c.loading}</p>
                    ) : (
                        <ul role="tabpanel" className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5 2xl:grid-cols-6">
                            {list.map((item) => {
                                const has = owned.has(item.id);
                                const on = item.slot ? loadout[item.slot] === item.id : false;
                                const p = progressOf(item, facts);
                                const label = has ? (on ? c.equipped : item.kind === 'shipPart' ? c.fitted : c.owned) : c.locked;
                                const later = has ? null : laterText(c, item, facts);
                                return (
                                    <li key={item.id} className="min-w-0">
                                        <button
                                            type="button"
                                            onClick={() => onTile(item)}
                                            aria-pressed={item.slot && has ? on : undefined}
                                            className={`flex h-full min-h-11 w-full flex-col rounded-lg border p-2 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-color_accent ${
                                                on ? 'border-color_accent bg-color_sec ring-2 ring-color_accent' : trying === item.id ? 'border-amber-400 bg-color_sec' : 'border-border_detail bg-color_sec'
                                            }`}
                                        >
                                            <span className="relative block aspect-[4/3] w-full rounded-md bg-slate-100 dark:bg-slate-400/80">
                                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                                <img
                                                    src={`${ART}/${item.id}-icon.svg`}
                                                    alt=""
                                                    width={96}
                                                    height={96}
                                                    loading="lazy"
                                                    decoding="async"
                                                    className={`absolute inset-[10%] h-[80%] w-[80%] object-contain ${has ? '' : 'opacity-55 grayscale'}`}
                                                />
                                                <span
                                                    className={`absolute left-1 top-1 rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                                                        on ? 'bg-color_accent text-white dark:text-background' : has ? 'bg-emerald-100 text-emerald-900 dark:bg-emerald-900 dark:text-emerald-100' : 'bg-color_sec text-color_text_sec'
                                                    }`}
                                                >
                                                    {has ? '' : '🔒 '}
                                                    {label}
                                                </span>
                                            </span>
                                            <span className="mt-2 block truncate text-sm font-semibold text-color_text">{c.items[item.id]?.name}</span>
                                            {has ? (
                                                <span className="mt-0.5 line-clamp-2 text-xs text-color_text_sec">{c.items[item.id]?.desc}</span>
                                            ) : (
                                                <>
                                                    <span className="mt-0.5 text-xs text-color_text">{conditionText(c, item, facts)}</span>
                                                    <span className="mt-1 flex items-center gap-2" aria-hidden>
                                                        <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-background">
                                                            <span className="block h-full rounded-full bg-color_accent" style={{ width: `${Math.round((p.have / p.need) * 100)}%` }} />
                                                        </span>
                                                        <span className="text-[11px] tabular-nums text-color_text_sec">{fill(c.progress, { have: p.have, need: p.need })}</span>
                                                    </span>
                                                    {later && <span className="mt-1 text-[11px] text-color_text_sec">{later}</span>}
                                                </>
                                            )}
                                        </button>
                                    </li>
                                );
                            })}
                        </ul>
                    )}

                    <div className={`${card} mt-4 flex flex-col gap-3 p-4 sm:flex-row sm:items-center`}>
                        <p className="min-w-0 text-sm text-color_text_sec sm:flex-1">
                            {c.fair}
                            {guest && <span className="mt-1 block text-xs">{c.guestNote}</span>}
                        </p>
                        {/* Phones: the two buttons share the full width under the text; from sm they sit beside it. */}
                        <div className="grid grid-cols-2 gap-2 sm:flex sm:shrink-0">
                            <Link
                                href="/journey"
                                className="inline-flex min-h-11 items-center justify-center rounded-lg border border-border_detail bg-color_sec px-4 text-center text-sm font-semibold text-color_text focus-visible:outline focus-visible:outline-2 focus-visible:outline-color_accent"
                            >
                                {c.toJourney}
                            </Link>
                            <Link
                                href="/play"
                                className="inline-flex min-h-11 items-center justify-center rounded-lg bg-color_accent px-4 text-center text-sm font-semibold text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-color_accent dark:text-background"
                            >
                                {c.play}
                            </Link>
                        </div>
                    </div>
                </section>
            </div>
        </div>
    );
}
