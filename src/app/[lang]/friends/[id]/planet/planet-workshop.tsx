'use client';

/**
 * H2 · Trái Đất và xưởng (docs/nghiep-vu/23-hanh-trinh-he-mat-troi.md mục 4a, 7, 9; tài liệu 22):
 * the group's planet is the Earth. Its 24 tools sit in five systems and open by share of the
 * stage 1 target; Chip says one or two short lines about each when it is chosen or newly open.
 *
 *  - 2D first: the NASA globe lit by the Sun where it really is now, and why there are seasons
 *    (axis tilted 23.44°). No three.js, about 55 kB of picture.
 *  - "Xem 3D và đặt đồ" loads the terrarium (three.js) on tap, only on a device that can carry it
 *    (`canRender3d`). There the Sun and the Moon follow the real Vietnam time ("Giờ thật").
 *  - Members change the Earth and it is saved for the whole group; visitors only look.
 */

import dynamic from 'next/dynamic';
import Link from '@/src/components/locale-link';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLanguage } from '@/src/context/languageContext';
import { canRender3d } from '@/src/components/planet/can-render-3d';
import { CubeIcon } from '@/src/components/planet/cube-icon';
import { DAILY_CAP } from '@/src/lib/planet/progress';
import { TOOL_IDS, isUnlocked, missingXp, needXp, share, unlockOf, unlockProgress, type WorkshopToolId } from '@/src/lib/planet/unlocks';
import { MAX_ACTIONS, WORLD_VERSION, cleanName, type SavedAction, type SavedWorld } from '@/src/lib/planet/workshop-world';
import { sunElevation, terrariumSky, vietnamClock } from '@/src/lib/planet/workshop-earth';
import { seasonalDecorOn, vnDayOf } from '@/src/lib/friends/seasonal-decor';
import type { WorkshopView } from '@/src/lib/planet/workshop-server';
import type { PocketWorldController } from '@/src/features/pocket-world/three/PocketWorldScene';
import type { WorldState } from '@/src/features/pocket-world/types/world';
import type { WorldThemeId } from '@/src/features/pocket-world/types/themes';
import type { Gate } from '@/src/features/pocket-world/ui/gate';
import { formatXp } from '@/src/features/pocket-world/ui/lock';
import { TOOL_ICON, dyn, unlockIcon, unlockLabel, type Translate } from '@/src/features/pocket-world/ui/labels';
import { ToolsPanel } from '@/src/features/pocket-world/ui/tools-panel';
import { ViewPanel } from '@/src/features/pocket-world/ui/view-panel';
import { WorldPanel } from '@/src/features/pocket-world/ui/world-panel';
import { UnlockList } from '@/src/features/pocket-world/ui/unlock-list';
import { initialWorldState } from '@/src/features/pocket-world/ui/initial-state';

// The globe is a canvas drawn once the NASA picture has loaded, so its drawing code loads with it, after
// the page, in a box of its own size (a night disc in the glass) — no shift, and the workshop keeps its budget.
const EarthGlobe2d = dynamic(() => import('@/src/components/planet/earth-globe-2d').then((m) => m.EarthGlobe2d), {
    ssr: false,
    loading: () => (
        <div aria-hidden="true" className="mx-auto mt-1 aspect-square w-full max-w-[460px] p-[1.5%]">
            <div className="h-full w-full rounded-full bg-[#262033] ring-[3px] ring-[#7fa9cf]/70" />
        </div>
    ),
});
// Chip's picture shows only in the hint bubbles, after the page.
const Mascot = dynamic(() => import('@/src/components/chat/mascot').then((m) => m.Mascot), { ssr: false, loading: () => <span aria-hidden="true" className="inline-block h-10 w-10 flex-none" /> });
// The seasons diagram is the second block (below the globe on a phone): it loads right after the page,
// in a box of its own size, so the workshop stays in its first-load budget (skill game9k-fast-load).
const EarthSeasons = dynamic(() => import('@/src/components/planet/earth-seasons').then((m) => m.EarthSeasons), {
    ssr: false,
    loading: () => <div aria-hidden="true" className="aspect-[360/172] w-full rounded-xl bg-terra-night" />,
});


type Tab = 'tools' | 'view' | 'world' | 'road';
const TABS: { id: Tab; icon: string; label: string; only3d?: boolean }[] = [
    { id: 'tools', icon: '🌍', label: 'earth.tab.systems' },
    { id: 'view', icon: '🎥', label: 'workshop.tab.view', only3d: true },
    { id: 'world', icon: '🏡', label: 'workshop.tab.world', only3d: true },
    { id: 'road', icon: '🔓', label: 'workshop.tab.road' },
];

type Notice = { kind: 'locked'; id: string } | { kind: 'viewer' } | { kind: 'full' } | { kind: 'conflict' };
type Chip = { tool: WorkshopToolId; fresh: boolean; more: number };
type SaveState = 'idle' | 'saving' | 'saved' | 'error';
const EARTH: WorldThemeId = 'earth';
const seenKey = (id: string) => `g9k-earth-open-${id}`;

const initialState = initialWorldState;

export function PlanetWorkshop({ id }: { id: string }) {
    const { t: tr, locale } = useLanguage();
    const t = tr as Translate;
    const [data, setData] = useState<WorkshopView | null>(null);
    const [error, setError] = useState<'sign_in' | 'not_found' | 'failed' | null>(null);
    const [loadKey, setLoadKey] = useState(0);
    const [can3d, setCan3d] = useState<boolean | null>(null);
    const [mode, setMode] = useState<'2d' | '3d'>('2d');
    const [scene, setScene] = useState<'loading' | 'ready' | 'failed'>('loading');
    const [tab, setTab] = useState<Tab>('tools');
    const [sheetOpen, setSheetOpen] = useState(true);
    const [notice, setNotice] = useState<Notice | null>(null);
    const [chip, setChip] = useState<Chip | null>(null);
    const [save, setSave] = useState<SaveState>('idle');
    const [state, setState] = useState<WorldState>(initialState);
    const [tool, setTool] = useState<WorkshopToolId | null>(null);
    const [named, setNamed] = useState('');
    const [actionCount, setActionCount] = useState(0);
    const [now, setNow] = useState(() => new Date());

    const box = useRef<HTMLDivElement>(null);
    const [world, setWorld] = useState<PocketWorldController | null>(null);
    const actions = useRef<SavedAction[]>([]);
    const customName = useRef('');
    const rev = useRef(0);
    const stateRef = useRef(state);
    stateRef.current = state;
    const toolRef = useRef(tool);
    toolRef.current = tool;
    const lastSaved = useRef('');

    // The real time, once a minute (the globe, the seasons and the clock).
    useEffect(() => {
        const timer = window.setInterval(() => setNow(new Date()), 60_000);
        return () => window.clearInterval(timer);
    }, []);

    // ── Data ──
    useEffect(() => {
        let cancelled = false;
        fetch(`/api/friends/${id}/planet/world`, { cache: 'no-store' })
            .then(async (res) => {
                if (cancelled) return;
                if (res.status === 401) return setError('sign_in');
                if (res.status === 404 || res.status === 400) return setError('not_found');
                if (!res.ok) return setError('failed');
                const view = (await res.json()) as WorkshopView;
                actions.current = [...view.world.actions];
                customName.current = view.world.name;
                setNamed(view.world.name);
                rev.current = view.rev;
                setActionCount(view.world.actions.length);
                setState(initialState());
                setData(view);
                setError(null);
            })
            .catch(() => !cancelled && setError('failed'));
        return () => {
            cancelled = true;
        };
    }, [id, loadKey]);

    useEffect(() => setCan3d(canRender3d()), []);

    // Festival decorations (J4 data): the same for every group, up a few days before and put away after.
    const decorDay = vnDayOf(now);
    const decor = useMemo(() => seasonalDecorOn(decorDay), [decorDay]);
    const decorRef = useRef(decor);
    decorRef.current = decor;
    const decorIcons = useMemo(() => decor?.items.map((i) => i.icon) ?? [], [decor]);
    const globeLabels = useMemo(
        () => ({
            alt: t('earth.globe.alt'),
            vietnam: t('earth.globe.vn'),
            sun: t('earth.globe.sun'),
            tropic: t('earth.globe.tropic'),
            equator: t('earth.globe.equator'),
            drag: t('earth.globe.drag'),
        }),
        [t],
    );

    const progress = useMemo(() => data?.progress ?? { xp: 0, target: 3000, peak: 0, done: false }, [data]);
    const member = data?.role === 'member';
    const open = useCallback((uid: string) => isUnlocked(uid, progress), [progress]);
    const openRef = useRef(open);
    openRef.current = open;

    // Chip greets tools that opened since this device last looked (members only, once each).
    useEffect(() => {
        if (!data || data.role !== 'member') return;
        const openTools = TOOL_IDS.filter((tl) => isUnlocked(`tool:${tl}`, data.progress));
        let seen: string[] | null = null;
        try {
            const raw = window.localStorage.getItem(seenKey(id));
            seen = raw ? (JSON.parse(raw) as string[]) : null;
        } catch {
            seen = null;
        }
        try {
            window.localStorage.setItem(seenKey(id), JSON.stringify(openTools));
        } catch {
            /* private mode: Chip just stays quiet */
        }
        const fresh = seen ? openTools.filter((tl) => !seen.includes(tl)) : openTools.slice(-1);
        if (fresh.length) setChip({ tool: fresh[fresh.length - 1], fresh: true, more: fresh.length - 1 });
    }, [data, id]);

    const gate: Gate = useMemo(
        () => ({
            open,
            need: (uid: string) => needXp(uid, progress),
            pct: (uid: string) => unlockOf(uid)?.pct ?? Infinity,
            locked: (uid: string) => setNotice({ kind: 'locked', id: uid }),
            canEdit: member,
            viewerOnly: () => setNotice({ kind: 'viewer' }),
            t,
            locale,
        }),
        [open, progress, member, t, locale],
    );

    // ── The 3D scene, only after "Xem 3D" ──
    useEffect(() => {
        if (mode !== '3d' || !data || !can3d || !box.current) return;
        let cancelled = false;
        let dispose: (() => void) | null = null;
        setScene('loading');
        import('@/src/features/pocket-world/three/PocketWorldScene')
            .then(({ PocketWorldController }) => {
                if (cancelled || !box.current) return;
                const w = new PocketWorldController(box.current, setState, { localSpacePlanets: false });
                const saved = data.world;
                w.setReadOnly(data.role !== 'member');
                w.setWorldTheme(EARTH, saved.name === '');
                w.setShowCoordinateAxes(false);
                w.setRealSky(() => terrariumSky(new Date()));
                w.setSeasonalDecor(decorRef.current?.items ?? []);
                if (saved.name) setState((s) => ({ ...s, planetName: saved.name }));
                w.replaySurfaceActions(saved.actions);
                if (saved.time !== 'auto') w.setTimeMode(saved.time);
                w.setSurfaceActionHooks(
                    (active) => {
                        const chosen = toolRef.current;
                        if (!chosen || chosen !== active) return false;
                        if (!openRef.current(`tool:${chosen}`) || !openRef.current('menu:tools')) {
                            setNotice({ kind: 'locked', id: `tool:${chosen}` });
                            return false;
                        }
                        if (actions.current.length >= MAX_ACTIONS) {
                            setNotice({ kind: 'full' });
                            return false;
                        }
                        return true;
                    },
                    (active, dir) => {
                        if (active === 'grow') actions.current.push({ t: 'grow' });
                        else if (dir) actions.current.push({ t: active, d: dir.map((n) => Number(n.toFixed(4))) as [number, number, number] });
                        setActionCount(actions.current.length);
                    },
                );
                // An upright phone: step back so the whole orb fits (as on the group page).
                if (box.current.clientHeight > box.current.clientWidth) w.zoomBy(1 / 1.3);
                setWorld(w);
                lastSaved.current = '';
                setScene('ready');
                const canvas = box.current.querySelector('canvas');
                const lost = (e: Event) => {
                    e.preventDefault();
                    setScene('failed');
                    setMode('2d');
                };
                canvas?.addEventListener('webglcontextlost', lost);
                dispose = () => {
                    canvas?.removeEventListener('webglcontextlost', lost);
                    w.dispose();
                };
            })
            .catch(() => {
                if (cancelled) return;
                setScene('failed');
                setMode('2d');
            });
        return () => {
            cancelled = true;
            dispose?.();
            setWorld(null);
        };
    }, [mode, data, can3d]);

    // A festival starts or ends while the page is open.
    useEffect(() => {
        world?.setSeasonalDecor(decor?.items ?? []);
    }, [world, decor]);

    // ── Saving: what the group changed, debounced, checked again on the server ──
    const snapshot = useCallback(
        (): Omit<SavedWorld, 'peak'> => ({ v: WORLD_VERSION, name: customName.current, theme: 'earth', time: stateRef.current.timeMode, actions: actions.current }),
        [],
    );

    useEffect(() => {
        if (!member || mode !== '3d' || scene !== 'ready' || state.tourActive) return;
        const body = snapshot();
        const key = JSON.stringify(body);
        if (lastSaved.current === '') {
            lastSaved.current = key; // the world as loaded
            return;
        }
        if (key === lastSaved.current) return;
        const timer = window.setTimeout(async () => {
            setSave('saving');
            try {
                const res = await fetch(`/api/friends/${id}/planet/world`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ rev: rev.current, world: body }),
                });
                if (res.status === 409) {
                    setNotice({ kind: 'conflict' });
                    setSave('idle');
                    setLoadKey((k) => k + 1);
                    return;
                }
                const out = (await res.json().catch(() => ({}))) as { rev?: number; locked?: string };
                if (!res.ok) {
                    if (out.locked) setNotice({ kind: 'locked', id: out.locked });
                    setSave('error');
                    return;
                }
                rev.current = out.rev ?? rev.current + 1;
                lastSaved.current = key;
                setSave('saved');
            } catch {
                setSave('error');
            }
        }, 1500);
        return () => window.clearTimeout(timer);
    }, [state, actionCount, member, mode, scene, id, snapshot]);

    // ── Actions ──
    const selectTool = (next: WorkshopToolId) => {
        setChip({ tool: next, fresh: false, more: 0 });
        if (mode !== '3d') return;
        setTool(next);
        world?.setTool(next);
        world?.setInteractionMode('spin');
    };
    const rename = (raw: string) => {
        const name = cleanName(raw);
        customName.current = name;
        setNamed(name);
        setState((s) => ({ ...s, planetName: name || t('earth.title') }));
        if (!name) world?.setWorldTheme(EARTH, true);
    };

    // Chip's line stays long enough to read, then steps aside; notices fade on their own.
    useEffect(() => {
        if (!chip) return;
        const timer = window.setTimeout(() => setChip(null), 14000);
        return () => window.clearTimeout(timer);
    }, [chip]);

    useEffect(() => {
        if (!notice) return;
        const timer = window.setTimeout(() => setNotice(null), notice.kind === 'locked' ? 7000 : 4500);
        return () => window.clearTimeout(timer);
    }, [notice]);

    // ── Render ──
    if (error) {
        const msg = error === 'sign_in' ? t('workshop.err.signIn') : error === 'not_found' ? t('workshop.err.notFound') : t('workshop.err.failed');
        return (
            <div className="terra-scope mx-auto max-w-md px-4 py-24 text-center text-terra-ink">
                <p className="text-base">{msg}</p>
                <Link href={error === 'sign_in' ? '/auth/sign-in' : '/friends'} className="mt-4 inline-flex h-11 items-center rounded-xl bg-terra-ink px-5 text-sm font-semibold text-terra-raised">
                    {error === 'sign_in' ? t('workshop.signIn') : t('workshop.back')}
                </Link>
            </div>
        );
    }

    const pct = share(progress);
    const items = unlockProgress(progress);
    const title = named || t('earth.title');
    const is3d = mode === '3d' && can3d === true;
    const vnDay = sunElevation(now) > -0.833;

    const header = (
        <header className={`${is3d ? 'pointer-events-none absolute inset-x-0 top-0' : ''} space-y-2 p-3 pt-[max(0.75rem,env(safe-area-inset-top))] text-terra-ink lg:px-4`}>
            <div className="flex items-center gap-2">
                <Link href={`/friends/${id}`} aria-label={t('workshop.back')} className="pointer-events-auto flex h-11 w-11 flex-none items-center justify-center rounded-xl border border-terra-line-strong bg-terra-paper text-lg text-terra-ink shadow-lg hover:bg-terra-sunk">
                    ←
                </Link>
                <div className={`min-w-0 flex-1 ${is3d ? 'w-fit flex-none rounded-xl border border-terra-line-strong bg-terra-paper/95 px-3 py-1 shadow-lg' : ''}`}>
                    <p className="truncate text-xs text-terra-mute">{data ? `${data.group.name} · ${t('earth.title')}` : t('earth.title')}</p>
                    <h1 className={`font-display truncate font-semibold ${is3d ? 'text-base' : 'text-xl sm:text-2xl'}`}>{data ? title : '…'}</h1>
                </div>
                {is3d ? (
                    <button type="button" onClick={() => setMode('2d')} className="pointer-events-auto ml-auto h-11 flex-none rounded-xl bg-terra-ink px-4 text-sm font-semibold text-terra-raised shadow-xl">
                        {t('earth.close2d')}
                    </button>
                ) : null}
            </div>
            <div className={`terra-panel pointer-events-auto rounded-2xl border border-terra-line-strong px-3 py-2 ${is3d ? 'max-w-md bg-terra-paper/95' : 'bg-terra-paper'}`}>
                <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-semibold">{progress.done ? t('earth.stageDone') : t('earth.stage', { pct })}</span>
                    <span className="tabular-nums text-terra-mute">
                        {!member && data ? t('workshop.viewing') : save === 'saving' ? t('workshop.saving') : save === 'saved' ? t('workshop.saved') : save === 'error' ? t('workshop.saveFailed') : t('earth.stageXp', { have: formatXp(progress.xp), target: formatXp(progress.target) })}
                    </span>
                </div>
                <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-terra-sunk ring-1 ring-inset ring-terra-line" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} aria-label={t('earth.stage', { pct })}>
                    <div className="h-full rounded-full bg-terra-moss" style={{ width: `${pct}%` }} />
                </div>
                <p className="mt-1 text-[11px] text-terra-mute">{t('earth.progress', { done: items.done, total: items.total })}</p>
            </div>
        </header>
    );

    const panel = (
        <>
            <nav className="grid flex-none gap-1 border-b border-terra-line bg-terra-sunk/60 p-1.5" style={{ gridTemplateColumns: `repeat(${TABS.filter((x) => is3d || !x.only3d).length}, minmax(0, 1fr))` }} aria-label={t('earth.title')}>
                {TABS.filter((x) => is3d || !x.only3d).map((tb) => (
                    <button
                        key={tb.id}
                        type="button"
                        aria-pressed={tab === tb.id}
                        onClick={() => {
                            if (tab === tb.id) setSheetOpen((o) => !o);
                            else {
                                setTab(tb.id);
                                setSheetOpen(true);
                            }
                        }}
                        className={`flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-xl border px-0.5 text-[11px] font-semibold leading-tight transition-colors ${tab === tb.id ? 'border-terra-moss/50 bg-terra-moss-soft text-terra-moss-ink' : 'border-transparent text-terra-mute hover:bg-terra-paper hover:text-terra-ink'}`}
                    >
                        <span aria-hidden="true" className="text-base">
                            {tb.icon}
                        </span>
                        <span className="max-w-full truncate">{t(dyn(tb.label))}</span>
                    </button>
                ))}
            </nav>
            {sheetOpen ? (
                <div className={`min-h-0 flex-1 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] ${is3d ? 'overflow-y-auto overscroll-contain' : 'md:overflow-y-auto'}`}>
                    {!data ? (
                        <p className="text-sm text-terra-mute">{t('planet.loading')}</p>
                    ) : tab === 'tools' || (!is3d && tab !== 'road') ? (
                        <ToolsPanel gate={gate} activeTool={is3d ? tool : chip?.tool ?? null} onSelect={selectTool} actions={actionCount} placing={is3d} />
                    ) : tab === 'view' ? (
                        <ViewPanel gate={gate} world={world} state={state} />
                    ) : tab === 'world' ? (
                        <WorldPanel
                            gate={gate}
                            state={{ ...state, planetName: title }}
                            onRename={rename}
                            onGrow={() => world?.triggerGrowVillage()}
                            onTour={() => (state.tourActive ? world?.stopTour() : world?.startTour())}
                        />
                    ) : (
                        <div className="space-y-3">
                            <p className="text-sm text-terra-mute">
                                {t('earth.road', { target: formatXp(progress.target), members: Math.min(6, Math.max(2, data.members)) })} {t('workshop.howTo', { cap: DAILY_CAP })}
                            </p>
                            <UnlockList gate={gate} />
                        </div>
                    )}
                </div>
            ) : null}
        </>
    );

    const bubbles = (
        <div className={`${is3d ? 'absolute' : 'fixed z-40'} inset-x-3 bottom-3 mx-auto max-w-md space-y-2`}>
            {chip ? (
                <div role="status" className="terra-panel relative flex gap-2.5 rounded-2xl border border-terra-line-strong bg-terra-paper p-3 pr-12 text-sm text-terra-ink shadow-2xl">
                    <Mascot size={40} className="flex-none" />
                    <div className="min-w-0 space-y-0.5">
                        <p className="text-xs font-semibold text-terra-moss">
                            {t('earth.chip')} · {TOOL_ICON[chip.tool]} {chip.fresh ? t('earth.newItem', { name: t(dyn(`workshop.tool.${chip.tool}`)) }) : t(dyn(`workshop.tool.${chip.tool}`))}
                            {chip.more > 0 ? ` ${t('earth.moreNew', { n: chip.more })}` : ''}
                        </p>
                        <p>{t(dyn(`earth.chip.${chip.tool}`))}</p>
                        {!is3d && open(`tool:${chip.tool}`) && can3d ? <p className="text-xs text-terra-mute">{t('earth.place3d')}</p> : null}
                    </div>
                    <button type="button" onClick={() => setChip(null)} aria-label={t('planet.close')} className="absolute right-1 top-1 flex h-11 w-11 items-center justify-center text-terra-mute hover:text-terra-ink">
                        ✕
                    </button>
                </div>
            ) : null}
            {notice ? (
                <div role="status" className="terra-panel relative rounded-2xl border border-terra-line-strong bg-terra-paper p-3 text-sm text-terra-ink shadow-2xl">
                    <NoticeBody notice={notice} t={t} locale={locale} progress={progress} groupId={id} />
                    <button type="button" onClick={() => setNotice(null)} aria-label={t('planet.close')} className="absolute right-1 top-1 flex h-11 w-11 items-center justify-center text-terra-mute hover:text-terra-ink">
                        ✕
                    </button>
                </div>
            ) : null}
        </div>
    );

    if (is3d) {
        return (
            <div className="terra-scope fixed inset-0 z-40 flex h-[100dvh] w-full flex-col overflow-hidden bg-terra-night text-terra-ink md:flex-row">
                <div className="relative min-h-0 flex-1">
                    <div ref={box} className="absolute inset-0 touch-none" aria-label={t('workshop.canvas')} />
                    {scene === 'loading' ? (
                        <p className="pointer-events-none absolute inset-0 flex items-center justify-center">
                            <span className="rounded-xl border border-terra-line-strong bg-terra-paper/95 px-4 py-2 text-sm font-medium text-terra-ink shadow-xl">{t('planet.loading')}</span>
                        </p>
                    ) : null}
                    {header}
                    {state.timeMode === 'auto' && scene === 'ready' ? (
                        <p className="pointer-events-none absolute inset-x-3 top-[9.75rem] mx-auto w-fit max-w-full rounded-xl border border-terra-line-strong bg-terra-paper/90 px-3 py-1 text-center text-[11px] text-terra-mute shadow-lg">
                            🕰️ {t('earth.now.clock', { time: vietnamClock(now) })} · {t('earth.sky3d')}
                        </p>
                    ) : null}
                    {bubbles}
                </div>
                <aside className={`flex min-h-0 flex-col rounded-t-3xl border-t border-terra-line-strong bg-terra-paper md:h-full md:max-h-none md:w-[380px] md:rounded-none md:border-l md:border-t-0 ${sheetOpen ? 'max-h-[46dvh]' : ''}`}>{panel}</aside>
            </div>
        );
    }

    // 2D: a normal page that scrolls; the globe and the seasons first, the systems beside them on a laptop.
    return (
        <div className="terra-scope min-h-[100dvh] bg-terra-page pb-28">
            <div className="mx-auto max-w-[1440px]">
                {header}
                <div className="grid gap-4 px-3 md:grid-cols-[minmax(0,1fr)_380px] lg:px-4">
                    <div className="grid content-start gap-4 lg:grid-cols-2">
                        <section className="terra-panel relative overflow-hidden rounded-2xl border border-terra-line-strong bg-terra-night p-3 text-[#f4ede1]">
                            <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 text-sm">
                                <span className="rounded-xl border border-terra-line-strong bg-terra-paper/95 px-2.5 py-1 font-semibold tabular-nums text-terra-ink shadow">🕰️ {t('earth.now.clock', { time: vietnamClock(now) })}</span>
                                <span className="rounded-xl bg-white/10 px-2.5 py-1 text-[#f4ede1]/90 ring-1 ring-white/10">{vnDay ? `☀️ ${t('earth.now.day')}` : `🌙 ${t('earth.now.night')}`}</span>
                            </div>
                            {decor ? (
                                <p className="relative z-10 mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 rounded-xl bg-white/10 px-3 py-2 text-sm ring-1 ring-white/10">
                                    <span className="font-semibold">{t(dyn(`j4.decor.${decor.festival}`))}</span>
                                    <span aria-hidden="true">{decor.items.map((i) => i.icon).join(' ')}</span>
                                    <span className="text-xs text-[#f4ede1]/70">{t('j4.decor.until', { date: `${decor.until.slice(8, 10)}/${decor.until.slice(5, 7)}` })}</span>
                                </p>
                            ) : null}
                            <EarthGlobe2d
                                at={now}
                                decor={decorIcons}
                                className="mx-auto mt-1 max-w-[460px]"
                                labels={globeLabels}
                            />
                            <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                                {can3d ? (
                                    <button
                                        type="button"
                                        onClick={() => setMode('3d')}
                                        className="flex h-11 items-center gap-2 rounded-xl border border-terra-line-strong bg-terra-paper px-4 text-sm font-semibold text-terra-ink shadow-xl hover:bg-terra-sunk active:scale-95"
                                    >
                                        <CubeIcon className="h-4 w-4 text-terra-moss" />
                                        {t('earth.open3d')}
                                    </button>
                                ) : can3d === false ? (
                                    <p className="text-xs text-[#f4ede1]/75">{t('earth.no3d')}</p>
                                ) : (
                                    <span />
                                )}
                                <span className="text-[11px] text-[#f4ede1]/60">{t('earth.globe.credit')}</span>
                            </div>
                        </section>
                        <section className="terra-panel rounded-2xl border border-terra-line-strong bg-terra-paper p-3 text-terra-ink">
                            <h2 className="font-display px-1 text-lg font-semibold">{t('earth.season.title')}</h2>
                            <EarthSeasons at={now} t={t} locale={locale} />
                            <p className="mt-3 flex items-start gap-2.5 rounded-xl border border-terra-line bg-terra-sunk p-2.5 text-sm">
                                <Mascot size={36} className="flex-none" />
                                <span>
                                    <span className="font-semibold text-terra-moss">{t('earth.chip')}: </span>
                                    {t('earth.season.chip')}
                                </span>
                            </p>
                        </section>
                    </div>
                    <aside className="terra-panel flex flex-col overflow-hidden rounded-2xl border border-terra-line-strong bg-terra-paper text-terra-ink md:sticky md:top-3 md:max-h-[calc(100dvh-1.5rem)] md:self-start">
                        <h2 className="font-display border-b border-terra-line px-3 py-2.5 text-lg font-semibold">{t('earth.systems')}</h2>
                        {panel}
                    </aside>
                </div>
            </div>
            {bubbles}
        </div>
    );
}

function NoticeBody({ notice, t, locale, progress, groupId }: { notice: Notice; t: Translate; locale: string; progress: WorkshopView['progress']; groupId: string }) {
    if (notice.kind === 'viewer') return <p className="pr-8">{t('workshop.viewerHint')}</p>;
    if (notice.kind === 'full') return <p className="pr-8">{t('workshop.full', { max: MAX_ACTIONS })}</p>;
    if (notice.kind === 'conflict') return <p className="pr-8">{t('workshop.conflict')}</p>;
    const label = unlockLabel(notice.id, t, locale);
    if (notice.id.startsWith('soon:')) return <p className="pr-8">{t('workshop.soon.note')}</p>;
    const u = unlockOf(notice.id);
    const missing = missingXp(notice.id, progress);
    return (
        <div className="space-y-2 pr-8">
            <p className="font-semibold">
                <span aria-hidden="true">🔒 {unlockIcon(notice.id)} </span>
                {u ? t('earth.lockedTitle', { name: label, pct: u.pct }) : label}
            </p>
            <p>{t('workshop.missing', { have: formatXp(progress.xp), missing: formatXp(missing) })}</p>
            <p className="text-terra-mute">{t('workshop.howTo', { cap: DAILY_CAP })}</p>
            <div className="flex flex-wrap gap-2">
                <Link href="/" className="inline-flex h-11 items-center rounded-xl bg-blue-600 px-4 text-sm font-semibold text-white">
                    {t('workshop.play')}
                </Link>
                <Link href={`/friends/${groupId}`} className="inline-flex h-11 items-center rounded-xl border border-terra-line-strong bg-terra-raised px-4 text-sm font-medium">
                    {t('workshop.groupPage')}
                </Link>
            </div>
        </div>
    );
}
