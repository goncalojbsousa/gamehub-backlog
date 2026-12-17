'use client';

/**
 * S9 · Xưởng hành tinh (docs/nghiep-vu/22-xuong-hanh-tinh.md): the group's 3D Pocket World with
 * every menu, tool, theme and new planet of the source shown from the start. What the group
 * has not opened yet carries a padlock and the group XP it needs; tapping it says how much is
 * missing. Members change the planet and it is saved for the whole group; visitors only look.
 *
 * three.js loads only here, after the page shows, and only on a device that can carry it
 * (`canRender3d`); any other device gets the HD picture and the unlock road.
 */

import Link from 'next/link';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLanguage } from '@/src/context/languageContext';
import { canRender3d } from '@/src/components/planet/can-render-3d';
import { PLANET_THEMES, planetImage, planetName } from '@/src/lib/planet/themes';
import { DAILY_CAP } from '@/src/lib/planet/progress';
import { freeThemes, isUnlocked, unlockProgress, unlockXp, missingXp, type WorkshopToolId } from '@/src/lib/planet/unlocks';
import { MAX_ACTIONS, WORLD_VERSION, cleanName, type SavedAction, type SavedWorld } from '@/src/lib/planet/workshop';
import type { WorkshopView } from '@/src/lib/planet/workshop-server';
import type { PocketWorldController } from '@/src/features/pocket-world/three/PocketWorldScene';
import type { SpacePlanetConfig, WorldState } from '@/src/features/pocket-world/types/world';
import type { WorldThemeId } from '@/src/features/pocket-world/types/themes';
import type { Gate } from '@/src/features/pocket-world/ui/gate';
import { formatXp } from '@/src/features/pocket-world/ui/lock';
import { unlockIcon, unlockLabel, type Translate } from '@/src/features/pocket-world/ui/labels';
import { ToolsPanel } from '@/src/features/pocket-world/ui/tools-panel';
import { ViewPanel } from '@/src/features/pocket-world/ui/view-panel';
import { ThemePanel } from '@/src/features/pocket-world/ui/theme-panel';
import { SpacePanel, type SpaceActions } from '@/src/features/pocket-world/ui/space-panel';
import { WorldPanel } from '@/src/features/pocket-world/ui/world-panel';
import { UnlockList } from '@/src/features/pocket-world/ui/unlock-list';

type Tab = 'tools' | 'view' | 'themes' | 'space' | 'world' | 'road';
const TABS: { id: Tab; icon: string }[] = [
    { id: 'tools', icon: '🛠️' },
    { id: 'view', icon: '🎥' },
    { id: 'themes', icon: '🎨' },
    { id: 'space', icon: '🪐' },
    { id: 'world', icon: '🏡' },
    { id: 'road', icon: '🔓' },
];

type Notice = { kind: 'locked'; id: string } | { kind: 'viewer' } | { kind: 'full' } | { kind: 'conflict' } | { kind: 'slots' };
type SaveState = 'idle' | 'saving' | 'saved' | 'error';

const initialState = (theme: string): WorldState => ({
    planetName: '',
    population: 0,
    happiness: 0,
    dayCount: 1,
    activeTool: 'tree',
    activeView: 'orb',
    activeTheme: theme as WorldThemeId,
    interactionMode: 'spin',
    autoRotate: false,
    zoomPercent: 100,
    rotationDeg: { yaw: 0, pitch: 0, roll: 0 },
    timeMode: 'auto',
    timeOfDay: 0.24,
    tourActive: false,
    tourElapsed: 0,
    tourPhase: '',
    spacePlanets: [],
    focusedPlanetId: null,
    showCoordinateAxes: false,
    coordinatePlacementMode: false,
    placementHeightY: 0,
    objectCounts: { houses: 0, trees: 0, windmills: 0, lighthouses: 0, villagers: 0, sheep: 0, clouds: 0, flowers: 0, boats: 0 },
});

/** The three planets of the source's "sample constellation". */
const SAMPLE: SpacePlanetConfig[] = [
    { name: 'Hành Hỏa', x: 3.8, y: 1.4, z: -2.2, radius: 0.62, themeId: 'hoa', ringOverride: 'auto', seed: 17, spinSpeed: 0.42, orbitOrigin: false },
    { name: 'Sao Thổ', x: -4.2, y: 2.0, z: -2.8, radius: 0.78, themeId: 'saturn', ringOverride: 'saturn', seed: 64, spinSpeed: 0.28, orbitOrigin: false },
    { name: 'Tinh Tú · Thìn', x: 2.6, y: -0.8, z: 3.6, radius: 0.72, themeId: 'thin', ringOverride: 'zodiac', seed: 88, spinSpeed: 0.35, orbitOrigin: false },
];

export function PlanetWorkshop({ id }: { id: string }) {
    const { t: tr, locale } = useLanguage();
    const t = tr as Translate;
    const [data, setData] = useState<WorkshopView | null>(null);
    const [error, setError] = useState<'sign_in' | 'not_found' | 'failed' | null>(null);
    const [loadKey, setLoadKey] = useState(0);
    const [can3d, setCan3d] = useState<boolean | null>(null);
    const [scene, setScene] = useState<'loading' | 'ready' | 'failed'>('loading');
    const [tab, setTab] = useState<Tab>('tools');
    const [sheetOpen, setSheetOpen] = useState(true);
    const [notice, setNotice] = useState<Notice | null>(null);
    const [save, setSave] = useState<SaveState>('idle');
    const [state, setState] = useState<WorldState>(() => initialState('meadow'));
    const [tool, setTool] = useState<WorkshopToolId | null>(null);
    const [named, setNamed] = useState('');
    const [actionCount, setActionCount] = useState(0);
    const [hover, setHover] = useState<{ x: number; y: number; z: number } | null>(null);
    const [draft, setDraftState] = useState<SpacePlanetConfig>({ name: 'Kepler X-01', x: 3.4, y: 1.2, z: -1.8, radius: 0.65, themeId: 'meadow', ringOverride: 'auto', seed: 42, spinSpeed: 0.35, orbitOrigin: false });

    const box = useRef<HTMLDivElement>(null);
    const worldRef = useRef<PocketWorldController | null>(null);
    const [world, setWorld] = useState<PocketWorldController | null>(null);
    const actions = useRef<SavedAction[]>([]);
    const customName = useRef('');
    const rev = useRef(0);
    const stateRef = useRef(state);
    stateRef.current = state;
    const draftRef = useRef(draft);
    draftRef.current = draft;
    const toolRef = useRef(tool);
    toolRef.current = tool;
    const lastSaved = useRef('');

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
                setDraftState((d) => ({ ...d, themeId: view.world.theme as WorldThemeId }));
                setState(initialState(view.world.theme));
                setData(view);
                setError(null);
            })
            .catch(() => !cancelled && setError('failed'));
        return () => {
            cancelled = true;
        };
    }, [id, loadKey]);

    useEffect(() => setCan3d(canRender3d()), []);

    const xp = data?.xp ?? 0;
    const free = useMemo(() => freeThemes(data?.groupTheme, data?.world.theme), [data]);
    const member = data?.role === 'member';
    const open = useCallback((uid: string) => isUnlocked(uid, xp, free), [xp, free]);
    const openRef = useRef(open);
    openRef.current = open;

    const gate: Gate = useMemo(
        () => ({
            open,
            need: (uid: string) => unlockXp(uid),
            locked: (uid: string) => setNotice({ kind: 'locked', id: uid }),
            canEdit: member,
            viewerOnly: () => setNotice({ kind: 'viewer' }),
            t,
            locale,
        }),
        [open, member, t, locale],
    );

    // ── The 3D scene ──
    useEffect(() => {
        if (!data || !can3d || !box.current) return;
        let cancelled = false;
        let dispose: (() => void) | null = null;
        setScene('loading');
        import('@/src/features/pocket-world/three/PocketWorldScene')
            .then(({ PocketWorldController }) => {
                if (cancelled || !box.current) return;
                const w = new PocketWorldController(box.current, setState, { localSpacePlanets: false });
                const saved = data.world;
                w.setReadOnly(data.role !== 'member');
                w.setWorldTheme(saved.theme as WorldThemeId, saved.name === '');
                if (saved.name) setState((s) => ({ ...s, planetName: saved.name }));
                w.replaySurfaceActions(saved.actions);
                if (saved.time !== 'auto') w.setTimeMode(saved.time);
                for (const p of saved.planets) {
                    w.createSpacePlanet(
                        { name: p.name, x: p.x, y: p.y, z: p.z, radius: p.radius, themeId: p.themeId as WorldThemeId, ringOverride: p.ring, seed: p.seed, spinSpeed: p.spin, orbitOrigin: p.orbit },
                        false,
                    );
                }
                if (saved.planets.length === 0) w.setShowCoordinateAxes(false);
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
                w.setCoordinateCallbacks(
                    (x, y, z) => {
                        const next = stateRef.current.spacePlanets.length + 1;
                        if (!openRef.current(`slot:${next}`)) return setNotice({ kind: 'locked', id: `slot:${Math.min(next, 6)}` });
                        const d = draftRef.current;
                        w.createSpacePlanet({ ...d, name: d.name.trim() || 'Kepler', x, y, z }, false);
                        setDraftState((p) => ({ ...p, x, y, z, seed: Math.floor(Math.random() * 900) + 1 }));
                    },
                    (coord) => setHover(coord),
                );
                // An upright phone: step back so the whole orb fits (as on the group page).
                if (box.current.clientHeight > box.current.clientWidth) w.zoomBy(1 / 1.3);
                worldRef.current = w;
                setWorld(w);
                lastSaved.current = '';
                setScene('ready');
                const canvas = box.current.querySelector('canvas');
                const lost = (e: Event) => {
                    e.preventDefault();
                    setScene('failed');
                };
                canvas?.addEventListener('webglcontextlost', lost);
                dispose = () => {
                    canvas?.removeEventListener('webglcontextlost', lost);
                    w.dispose();
                };
            })
            .catch(() => !cancelled && setScene('failed'));
        return () => {
            cancelled = true;
            dispose?.();
            worldRef.current = null;
            setWorld(null);
        };
    }, [data, can3d]);

    // ── Saving: what the group changed, debounced, checked again on the server ──
    const snapshot = useCallback((): SavedWorld => {
        const s = stateRef.current;
        const planets = [...s.spacePlanets]
            .sort((a, b) => a.createdAt - b.createdAt)
            .map((p, i) => ({ slot: i + 1, name: cleanName(p.name, 24), x: p.x, y: p.y, z: p.z, radius: p.radius, themeId: p.themeId, ring: p.ringOverride, seed: Math.min(9999, Math.max(1, Math.round(p.seed))), spin: Math.min(2, Math.max(0, p.spinSpeed)), orbit: p.orbitOrigin }));
        return { v: WORLD_VERSION, name: customName.current, theme: s.activeTheme, time: s.timeMode, actions: actions.current, planets };
    }, []);

    useEffect(() => {
        if (!member || scene !== 'ready' || state.tourActive) return;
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
    }, [state, actionCount, member, scene, id, snapshot]);

    // ── Actions ──
    const selectTool = (next: WorkshopToolId) => {
        setTool(next);
        world?.setTool(next);
        world?.setInteractionMode('spin');
    };
    const selectTheme = (themeId: string) => {
        world?.setWorldTheme(themeId as WorldThemeId, customName.current === '');
    };
    const rename = (raw: string) => {
        const name = cleanName(raw);
        customName.current = name;
        setNamed(name);
        const theme = PLANET_THEMES.find((p) => p.id === stateRef.current.activeTheme);
        setState((s) => ({ ...s, planetName: name || (theme ? planetName(theme, 'en') : s.planetName) }));
        if (!name) world?.setWorldTheme(stateRef.current.activeTheme, true);
    };
    const space: SpaceActions = {
        create: (config) => {
            const next = state.spacePlanets.length + 1;
            if (next > 6) return setNotice({ kind: 'slots' });
            if (!open(`slot:${next}`)) return setNotice({ kind: 'locked', id: `slot:${next}` });
            if (!open(`theme:${config.themeId}`)) return setNotice({ kind: 'locked', id: `theme:${config.themeId}` });
            if (!['auto', 'none'].includes(config.ringOverride) && !open(`ring:${config.ringOverride}`)) return setNotice({ kind: 'locked', id: `ring:${config.ringOverride}` });
            world?.createSpacePlanet({ ...config, name: config.name.trim() || 'Kepler' }, true);
        },
        update: (pid, patch) => {
            if (patch.themeId && !open(`theme:${patch.themeId}`)) return setNotice({ kind: 'locked', id: `theme:${patch.themeId}` });
            if (patch.ringOverride && !['auto', 'none'].includes(patch.ringOverride) && !open(`ring:${patch.ringOverride}`)) return setNotice({ kind: 'locked', id: `ring:${patch.ringOverride}` });
            world?.updateSpacePlanet(pid, patch);
        },
        remove: (pid) => world?.removeSpacePlanet(pid),
        focus: (pid) => world?.focusSpacePlanet(pid),
        frameAll: () => world?.frameWholeCoordinateSystem(),
        toggleAxes: (on) => world?.setShowCoordinateAxes(on),
        togglePlacement: (on) => world?.setCoordinatePlacementMode(on, draft.y, draft.radius),
        sample: () => {
            if (!open('action:sample')) return setNotice({ kind: 'locked', id: 'action:sample' });
            for (const p of SAMPLE) world?.createSpacePlanet(p, false);
            world?.frameWholeCoordinateSystem();
        },
    };
    const setDraft = (next: SpacePlanetConfig) => {
        setDraftState(next);
        if (state.coordinatePlacementMode) world?.setCoordinatePlacementMode(true, next.y, next.radius);
    };

    // Notices fade on their own.
    useEffect(() => {
        if (!notice) return;
        const timer = window.setTimeout(() => setNotice(null), notice.kind === 'locked' ? 7000 : 4500);
        return () => window.clearTimeout(timer);
    }, [notice]);

    // ── Render ──
    if (error) {
        const msg = error === 'sign_in' ? t('workshop.err.signIn') : error === 'not_found' ? t('workshop.err.notFound') : t('workshop.err.failed');
        return (
            <div className="mx-auto max-w-md px-4 py-24 text-center">
                <p className="text-base">{msg}</p>
                <Link href={error === 'sign_in' ? '/auth/sign-in' : '/friends'} className="mt-4 inline-flex h-11 items-center rounded-full bg-stone-900 px-5 text-sm font-semibold text-white dark:bg-white dark:text-stone-900">
                    {error === 'sign_in' ? t('workshop.signIn') : t('workshop.back')}
                </Link>
            </div>
        );
    }

    const progress = unlockProgress(xp, free);
    const theme = PLANET_THEMES.find((p) => p.id === (data?.world.theme ?? 'meadow')) ?? PLANET_THEMES[0];
    const shown = PLANET_THEMES.find((p) => p.id === state.activeTheme) ?? theme;
    // The scene names an unnamed planet in English; show the theme's name in the reader's language.
    const title = named || planetName(shown, locale);
    const flat = can3d === false || scene === 'failed';

    return (
        <div className="fixed inset-0 z-40 flex h-[100dvh] w-full flex-col overflow-hidden bg-stone-950 text-stone-900 dark:text-stone-100 md:flex-row">
            {/* Planet */}
            <div className="relative min-h-0 flex-1">
                {flat && data ? (
                    // Weak phone or no WebGL: the HD picture of the same scene, nothing of three.js.
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                        src={planetImage(theme.id, 600)}
                        srcSet={`${planetImage(theme.id, 600)} 600w, ${planetImage(theme.id, 1200)} 1200w`}
                        sizes="(min-width: 768px) 60vw, 100vw"
                        alt={t('planet.alt', { name: planetName(theme, locale), group: data.group.name })}
                        className="absolute inset-0 h-full w-full object-cover"
                    />
                ) : (
                    <div ref={box} className="absolute inset-0 touch-none" aria-label={t('workshop.canvas')} />
                )}
                {!flat && scene === 'loading' ? <p className="pointer-events-none absolute inset-0 flex items-center justify-center text-sm text-white/80">{t('planet.loading')}</p> : null}

                <header className="pointer-events-none absolute inset-x-0 top-0 space-y-2 bg-gradient-to-b from-black/70 to-transparent p-3 pb-8 pt-[max(0.75rem,env(safe-area-inset-top))] text-white">
                    <div className="flex items-center gap-2">
                        <Link href={`/friends/${id}`} aria-label={t('workshop.back')} className="pointer-events-auto flex h-11 w-11 flex-none items-center justify-center rounded-full bg-white/90 text-lg text-stone-900">
                            ←
                        </Link>
                        <div className="min-w-0 flex-1">
                            <p className="truncate text-xs text-white/80">{data ? `${data.group.name} · ${t('workshop.title')}` : t('workshop.title')}</p>
                            <h1 className="truncate text-base font-semibold">{data ? title : '…'}</h1>
                        </div>
                        <span className="flex-none rounded-full bg-amber-300 px-3 py-1 text-sm font-bold text-stone-900">{t('workshop.xp', { xp: formatXp(xp) })}</span>
                    </div>
                    <div className="pointer-events-auto">
                        <div className="flex items-center justify-between text-xs">
                            <span>{t('workshop.progress', { done: progress.done, total: progress.total })}</span>
                            <span className="text-white/80">
                                {!member && data ? t('workshop.viewing') : save === 'saving' ? t('workshop.saving') : save === 'saved' ? t('workshop.saved') : save === 'error' ? t('workshop.saveFailed') : ''}
                            </span>
                        </div>
                        <div
                            className="mt-1 h-2 overflow-hidden rounded-full bg-white/25"
                            role="progressbar"
                            aria-valuemin={0}
                            aria-valuemax={progress.total}
                            aria-valuenow={progress.done}
                            aria-label={t('workshop.progress', { done: progress.done, total: progress.total })}
                        >
                            <div className="h-full rounded-full bg-emerald-400" style={{ width: `${(100 * progress.done) / Math.max(1, progress.total)}%` }} />
                        </div>
                    </div>
                </header>

                {state.focusedPlanetId && !flat ? (
                    <button type="button" onClick={() => world?.focusSpacePlanet(null)} className="absolute left-1/2 top-28 h-11 -translate-x-1/2 rounded-full bg-white/90 px-4 text-sm font-medium text-stone-900">
                        🏠 {t('workshop.space.home')}
                    </button>
                ) : null}

                {notice ? (
                    <div role="status" className="absolute inset-x-3 bottom-3 mx-auto max-w-md rounded-2xl bg-white p-3 text-sm text-stone-900 shadow-xl dark:bg-stone-800 dark:text-stone-100">
                        <NoticeBody notice={notice} t={t} locale={locale} xp={xp} free={free} groupId={id} />
                        <button type="button" onClick={() => setNotice(null)} aria-label={t('planet.close')} className="absolute right-1 top-1 flex h-11 w-11 items-center justify-center text-stone-500">
                            ✕
                        </button>
                    </div>
                ) : null}
            </div>

            {/* Panels */}
            <aside className={`flex min-h-0 flex-col bg-white dark:bg-stone-900 md:h-full md:max-h-none md:w-[380px] md:border-l md:border-stone-200 ${sheetOpen ? 'max-h-[46dvh]' : ''}`}>
                <nav hidden={flat} className="grid flex-none grid-cols-6 border-b border-stone-200 dark:border-stone-700" aria-label={t('workshop.title')}>
                    {TABS.map((tb) => (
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
                            className={`flex min-h-12 flex-col items-center justify-center gap-0.5 px-0.5 text-[11px] leading-tight ${tab === tb.id ? 'font-semibold text-emerald-700 dark:text-emerald-400' : 'text-stone-600 dark:text-stone-300'}`}
                        >
                            <span aria-hidden="true" className="text-base">
                                {tb.icon}
                            </span>
                            <span className="max-w-full truncate">{t(`workshop.tab.${tb.id}` as Parameters<Translate>[0])}</span>
                        </button>
                    ))}
                </nav>
                {sheetOpen ? (
                    <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
                        {!data ? (
                            <p className="text-sm text-stone-500">{t('planet.loading')}</p>
                        ) : flat && tab !== 'road' ? (
                            <div className="space-y-3">
                                <p className="text-sm text-stone-600 dark:text-stone-300">{t('workshop.flat')}</p>
                                <UnlockList gate={gate} />
                            </div>
                        ) : tab === 'tools' ? (
                            <ToolsPanel gate={gate} activeTool={tool} onSelect={selectTool} actions={actionCount} />
                        ) : tab === 'view' ? (
                            <ViewPanel gate={gate} world={world} state={state} />
                        ) : tab === 'themes' ? (
                            <ThemePanel gate={gate} activeTheme={state.activeTheme} onSelect={selectTheme} />
                        ) : tab === 'space' ? (
                            <SpacePanel
                                gate={gate}
                                planets={state.spacePlanets}
                                focusedId={state.focusedPlanetId}
                                showAxes={state.showCoordinateAxes}
                                placement={state.coordinatePlacementMode}
                                hover={hover}
                                draft={draft}
                                setDraft={setDraft}
                                actions={space}
                            />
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
                                <p className="text-sm text-stone-600 dark:text-stone-300">{t('workshop.road', { cap: DAILY_CAP })}</p>
                                <UnlockList gate={gate} />
                            </div>
                        )}
                    </div>
                ) : null}
            </aside>
        </div>
    );
}

function NoticeBody({ notice, t, locale, xp, free, groupId }: { notice: Notice; t: Translate; locale: string; xp: number; free: ReadonlySet<string>; groupId: string }) {
    if (notice.kind === 'viewer') return <p className="pr-8">{t('workshop.viewerHint')}</p>;
    if (notice.kind === 'full') return <p className="pr-8">{t('workshop.full', { max: MAX_ACTIONS })}</p>;
    if (notice.kind === 'conflict') return <p className="pr-8">{t('workshop.conflict')}</p>;
    if (notice.kind === 'slots') return <p className="pr-8">{t('workshop.slotsFull')}</p>;
    const label = unlockLabel(notice.id, t, locale);
    if (notice.id.startsWith('soon:')) return <p className="pr-8">{t('workshop.soon.note')}</p>;
    const need = unlockXp(notice.id);
    const missing = missingXp(notice.id, xp, free);
    return (
        <div className="space-y-2 pr-8">
            <p className="font-semibold">
                <span aria-hidden="true">🔒 {unlockIcon(notice.id)} </span>
                {t('workshop.lockedTitle', { name: label, xp: formatXp(need) })}
            </p>
            <p>{t('workshop.missing', { have: formatXp(xp), missing: formatXp(missing) })}</p>
            <p className="text-stone-600 dark:text-stone-300">{t('workshop.howTo', { cap: DAILY_CAP })}</p>
            <div className="flex flex-wrap gap-2">
                <Link href="/" className="inline-flex h-11 items-center rounded-full bg-emerald-600 px-4 text-sm font-semibold text-white">
                    {t('workshop.play')}
                </Link>
                <Link href={`/friends/${groupId}`} className="inline-flex h-11 items-center rounded-full border border-stone-300 px-4 text-sm dark:border-stone-600">
                    {t('workshop.groupPage')}
                </Link>
            </div>
        </div>
    );
}
